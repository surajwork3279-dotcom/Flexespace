import fs from "fs/promises";
import path from "path";
import { Pool } from "pg";
import { INITIAL_BLOGS, INITIAL_PROPERTIES } from "./seed-data";
import type {
  BlogPost,
  InquirySource,
  InquirySubmission,
  PropertyData,
} from "./types";

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
const DATA_DIR = process.env.DATA_DIR || BUNDLED_DATA_DIR;

const BUNDLED_PROPERTIES_FILE = path.join(BUNDLED_DATA_DIR, "properties.json");
const WRITABLE_PROPERTIES_FILE = path.join(DATA_DIR, "properties.json");

const BUNDLED_BLOGS_FILE = path.join(BUNDLED_DATA_DIR, "blogs.json");
const WRITABLE_BLOGS_FILE = path.join(DATA_DIR, "blogs.json");

const WRITABLE_INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

export const BUNDLED_UPLOADS_DIR = path.join(BUNDLED_DATA_DIR, "uploads");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// PostgreSQL Connection & Schema Bootstrap (Primary Production Store)
// ─────────────────────────────────────────────────────────────────────────────

const globalForPg = globalThis as typeof globalThis & {
  __flexespacesPgPool?: Pool;
  __flexespacesPgInitPromise?: Promise<void> | null;
};

function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url ? url : null;
}

function getPool(): Pool {
  if (globalForPg.__flexespacesPgPool) {
    return globalForPg.__flexespacesPgPool;
  }
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  const useSsl =
    process.env.DATABASE_SSL === "true" ||
    connectionString.includes("sslmode=require");

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  });

  globalForPg.__flexespacesPgPool = pool;
  return pool;
}

async function readBundledJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as T;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Use in-code seed fallback
  }
  return fallback;
}

async function ensurePostgresInitialized(): Promise<Pool> {
  const pool = getPool();

  if (!globalForPg.__flexespacesPgInitPromise) {
    globalForPg.__flexespacesPgInitPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS flexespaces_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS flexespaces_properties (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          sort_order INT NOT NULL DEFAULT 0,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS flexespaces_blogs (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          status TEXT NOT NULL DEFAULT 'published',
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS flexespaces_inquiries (
          id TEXT PRIMARY KEY,
          source TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_flexespaces_blogs_status_created
        ON flexespaces_blogs (status, created_at DESC);
      `);

      // Seed initial properties once if empty
      const propMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'properties_seeded'`,
      );
      if (propMeta.rowCount === 0) {
        const propCount = await pool.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM flexespaces_properties`,
        );
        if (Number(propCount.rows[0]?.count ?? 0) === 0) {
          for (let i = 0; i < INITIAL_PROPERTIES.length; i++) {
            const prop = INITIAL_PROPERTIES[i];
            await pool.query(
              `INSERT INTO flexespaces_properties (id, slug, sort_order, data)
               VALUES ($1, $2, $3, $4::jsonb)
               ON CONFLICT (id) DO NOTHING`,
              [prop.id, prop.slug, i, JSON.stringify(prop)],
            );
          }
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value)
           VALUES ('properties_seeded', 'true')
           ON CONFLICT (key) DO NOTHING`,
        );
      }

      // One-time v2 migration: Sector 44 -> Sector 32, nested routes, updated addresses & monthly coliving rates
      const v2Meta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'migration_v2_sector32_monthly_routes'`,
      );
      if (v2Meta.rowCount === 0) {
        await pool.query(
          `DELETE FROM flexespaces_properties WHERE id = 'sector-44'`,
        );
        for (let i = 0; i < INITIAL_PROPERTIES.length; i++) {
          const prop = INITIAL_PROPERTIES[i];
          await pool.query(
            `INSERT INTO flexespaces_properties (id, slug, sort_order, data, updated_at)
             VALUES ($1, $2, $3, $4::jsonb, NOW())
             ON CONFLICT (id) DO UPDATE
             SET slug = EXCLUDED.slug,
                 sort_order = EXCLUDED.sort_order,
                 data = EXCLUDED.data,
                 updated_at = NOW()`,
            [prop.id, prop.slug, i, JSON.stringify(prop)],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value)
           VALUES ('migration_v2_sector32_monthly_routes', 'true')
           ON CONFLICT (key) DO NOTHING`,
        );
      }

      // Seed initial blogs once if empty
      const blogMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'blogs_seeded'`,
      );
      if (blogMeta.rowCount === 0) {
        const blogCount = await pool.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM flexespaces_blogs`,
        );
        if (Number(blogCount.rows[0]?.count ?? 0) === 0) {
          const seedBlogs = await readBundledJson<BlogPost[]>(
            BUNDLED_BLOGS_FILE,
            INITIAL_BLOGS,
          );
          for (let i = 0; i < seedBlogs.length; i++) {
            const blog = seedBlogs[i];
            // Offset seeded timestamps in the past so newly created posts always sort first
            await pool.query(
              `INSERT INTO flexespaces_blogs (id, slug, status, data, created_at, updated_at)
               VALUES (
                 $1,
                 $2,
                 $3,
                 $4::jsonb,
                 NOW() - (($5::int + 1) * INTERVAL '1 day'),
                 NOW() - (($5::int + 1) * INTERVAL '1 day')
               )
               ON CONFLICT (id) DO NOTHING`,
              [blog.id, blog.slug, blog.status, JSON.stringify(blog), i],
            );
          }
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value)
           VALUES ('blogs_seeded', 'true')
           ON CONFLICT (key) DO NOTHING`,
        );
      }
    })().catch((err) => {
      // Reset promise on failure so subsequent requests can retry
      globalForPg.__flexespacesPgInitPromise = null;
      throw err;
    });
  }

  await globalForPg.__flexespacesPgInitPromise;
  return pool;
}

// ─────────────────────────────────────────────────────────────────────────────
// Local JSON Fallback (Development Only When DATABASE_URL Is Unset)
// ─────────────────────────────────────────────────────────────────────────────

async function ensureWritableDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonWithFallback<T>(
  writablePath: string,
  bundledPath: string,
): Promise<T | null> {
  const paths =
    writablePath === bundledPath ? [writablePath] : [writablePath, bundledPath];
  for (const filePath of paths) {
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      return JSON.parse(raw) as T;
    } catch {
      // Try next fallback
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Properties CRUD (3 Fixed Properties — Read & Update Only)
// ─────────────────────────────────────────────────────────────────────────────

export async function getProperties(): Promise<PropertyData[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query<{ data: PropertyData }>(
      `SELECT data FROM flexespaces_properties ORDER BY sort_order ASC, id ASC`,
    );
    if (res.rows.length > 0) {
      return res.rows.map((r) => r.data);
    }
    return INITIAL_PROPERTIES;
  }

  const parsed = await readJsonWithFallback<PropertyData[]>(
    WRITABLE_PROPERTIES_FILE,
    BUNDLED_PROPERTIES_FILE,
  );
  if (
    Array.isArray(parsed) &&
    parsed.length === 3 &&
    parsed.some((p) => p.id === "sector-32")
  ) {
    return parsed;
  }

  try {
    await ensureWritableDir();
    await fs.writeFile(
      WRITABLE_PROPERTIES_FILE,
      JSON.stringify(INITIAL_PROPERTIES, null, 2),
      "utf-8",
    );
  } catch {
    // Ignore local fallback write failures
  }
  return INITIAL_PROPERTIES;
}

export async function getPropertyById(
  id: PropertyData["id"],
): Promise<PropertyData | undefined> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query<{ data: PropertyData }>(
      `SELECT data FROM flexespaces_properties WHERE id = $1`,
      [id],
    );
    return res.rows[0]?.data;
  }

  const properties = await getProperties();
  return properties.find((p) => p.id === id);
}

export async function updateProperty(
  id: PropertyData["id"],
  updated: PropertyData,
): Promise<PropertyData | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingRes = await pool.query<{ data: PropertyData }>(
      `SELECT data FROM flexespaces_properties WHERE id = $1`,
      [id],
    );
    const existing = existingRes.rows[0]?.data;
    if (!existing) return null;

    // Strictly preserve immutable identity fields for the 3 fixed spaces
    const merged: PropertyData = {
      ...updated,
      id: existing.id,
      slug: existing.slug,
      publicRoute: existing.publicRoute,
      type: existing.type,
      headerVariant: existing.headerVariant,
    };

    await pool.query(
      `UPDATE flexespaces_properties
       SET data = $2::jsonb, updated_at = NOW()
       WHERE id = $1`,
      [id, JSON.stringify(merged)],
    );
    return merged;
  }

  const properties = await getProperties();
  const idx = properties.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const existing = properties[idx];
  const merged: PropertyData = {
    ...updated,
    id: existing.id,
    slug: existing.slug,
    publicRoute: existing.publicRoute,
    type: existing.type,
    headerVariant: existing.headerVariant,
  };

  properties[idx] = merged;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_PROPERTIES_FILE,
    JSON.stringify(properties, null, 2),
    "utf-8",
  );
  return merged;
}

// ─────────────────────────────────────────────────────────────────────────────
// Blogs CRUD (Full Create, Read, Update, Delete)
// ─────────────────────────────────────────────────────────────────────────────

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getBlogs(options?: {
  publishedOnly?: boolean;
}): Promise<BlogPost[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = options?.publishedOnly
      ? await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           WHERE status = 'published'
           ORDER BY created_at DESC, id ASC`,
        )
      : await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           ORDER BY created_at DESC, id ASC`,
        );
    return res.rows.map((r) => r.data);
  }

  const parsed = await readJsonWithFallback<BlogPost[]>(
    WRITABLE_BLOGS_FILE,
    BUNDLED_BLOGS_FILE,
  );
  const blogs: BlogPost[] = Array.isArray(parsed) ? parsed : INITIAL_BLOGS;

  if (!Array.isArray(parsed)) {
    try {
      await ensureWritableDir();
      await fs.writeFile(
        WRITABLE_BLOGS_FILE,
        JSON.stringify(INITIAL_BLOGS, null, 2),
        "utf-8",
      );
    } catch {
      // Ignore local fallback write failures
    }
  }

  if (options?.publishedOnly) {
    return blogs.filter((b) => b.status === "published");
  }
  return blogs;
}

export async function getBlogBySlug(
  slug: string,
  options?: { publishedOnly?: boolean },
): Promise<BlogPost | undefined> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = options?.publishedOnly
      ? await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           WHERE slug = $1 AND status = 'published'
           LIMIT 1`,
          [slug],
        )
      : await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           WHERE slug = $1
           LIMIT 1`,
          [slug],
        );
    return res.rows[0]?.data;
  }

  const blogs = await getBlogs(options);
  return blogs.find((b) => b.slug === slug);
}

export async function createBlog(post: BlogPost): Promise<BlogPost> {
  const baseSlug =
    sanitizeSlug(post.slug || post.title || "") || `post-${Date.now()}`;

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingSlugsRes = await pool.query<{ slug: string }>(
      `SELECT slug FROM flexespaces_blogs`,
    );
    const existingSlugs = new Set(existingSlugsRes.rows.map((r) => r.slug));

    let candidate = baseSlug;
    let suffix = 2;
    while (existingSlugs.has(candidate)) {
      candidate = `${baseSlug}-${suffix++}`;
    }

    const created: BlogPost = {
      ...post,
      id: post.id || `blog-${Date.now()}`,
      slug: candidate,
      status: post.status === "draft" ? "draft" : "published",
    };

    await pool.query(
      `INSERT INTO flexespaces_blogs (id, slug, status, data, created_at, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, NOW(), NOW())`,
      [created.id, created.slug, created.status, JSON.stringify(created)],
    );
    return created;
  }

  const blogs = await getBlogs();
  let candidate = baseSlug;
  let suffix = 2;
  while (blogs.some((b) => b.slug === candidate)) {
    candidate = `${baseSlug}-${suffix++}`;
  }

  const created: BlogPost = {
    ...post,
    id: post.id || `blog-${Date.now()}`,
    slug: candidate,
    status: post.status === "draft" ? "draft" : "published",
  };

  const next = [created, ...blogs];
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(next, null, 2),
    "utf-8",
  );
  return created;
}

export async function updateBlogById(
  id: string,
  updated: BlogPost,
): Promise<BlogPost | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingRes = await pool.query<{ data: BlogPost }>(
      `SELECT data FROM flexespaces_blogs WHERE id = $1`,
      [id],
    );
    const existing = existingRes.rows[0]?.data;
    if (!existing) return null;

    const cleanSlug = sanitizeSlug(updated.slug || "") || existing.slug;
    const otherSlugsRes = await pool.query<{ slug: string }>(
      `SELECT slug FROM flexespaces_blogs WHERE id <> $1`,
      [id],
    );
    const otherSlugs = new Set(otherSlugsRes.rows.map((r) => r.slug));

    let finalSlug = cleanSlug;
    let suffix = 2;
    while (otherSlugs.has(finalSlug)) {
      finalSlug = `${cleanSlug}-${suffix++}`;
    }

    const nextPost: BlogPost = {
      ...updated,
      id: existing.id,
      slug: finalSlug,
      status: updated.status === "draft" ? "draft" : "published",
    };

    await pool.query(
      `UPDATE flexespaces_blogs
       SET slug = $2, status = $3, data = $4::jsonb, updated_at = NOW()
       WHERE id = $1`,
      [id, nextPost.slug, nextPost.status, JSON.stringify(nextPost)],
    );
    return nextPost;
  }

  const blogs = await getBlogs();
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const cleanSlug = sanitizeSlug(updated.slug || "") || blogs[idx].slug;
  let finalSlug = cleanSlug;
  let suffix = 2;
  while (blogs.some((b, i) => i !== idx && b.slug === finalSlug)) {
    finalSlug = `${cleanSlug}-${suffix++}`;
  }

  const nextPost: BlogPost = {
    ...updated,
    id: blogs[idx].id,
    slug: finalSlug,
    status: updated.status === "draft" ? "draft" : "published",
  };

  blogs[idx] = nextPost;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(blogs, null, 2),
    "utf-8",
  );
  return nextPost;
}

export async function deleteBlogById(id: string): Promise<boolean> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `DELETE FROM flexespaces_blogs WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  const blogs = await getBlogs();
  const next = blogs.filter((b) => b.id !== id);
  if (next.length === blogs.length) return false;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(next, null, 2),
    "utf-8",
  );
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Partner & Careers Inquiries
// ─────────────────────────────────────────────────────────────────────────────

export async function createInquiry(input: {
  source: InquirySource;
  name: string;
  email: string;
  phone: string;
  notes: string;
}): Promise<InquirySubmission> {
  const submission: InquirySubmission = {
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    source: input.source,
    name: input.name,
    email: input.email,
    phone: input.phone,
    notes: input.notes,
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_inquiries (id, source, name, email, phone, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        submission.id,
        submission.source,
        submission.name,
        submission.email,
        submission.phone,
        submission.notes,
        submission.createdAt,
      ],
    );
    return submission;
  }

  let existing: InquirySubmission[] = [];
  try {
    const raw = await fs.readFile(WRITABLE_INQUIRIES_FILE, "utf-8");
    const parsed = JSON.parse(raw) as InquirySubmission[];
    if (Array.isArray(parsed)) existing = parsed;
  } catch {
    // First local inquiry
  }

  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_INQUIRIES_FILE,
    JSON.stringify([submission, ...existing], null, 2),
    "utf-8",
  );
  return submission;
}

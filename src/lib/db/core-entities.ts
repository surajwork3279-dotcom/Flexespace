import fs from "fs/promises";
import path from "path";
import { INITIAL_BLOGS, INITIAL_PROPERTIES } from "@/lib/seed-data";
import type {
  BlogPost,
  BlogStatus,
  InquirySource,
  InquirySubmission,
  PropertyData,
} from "@/lib/types";
import { createDefaultSeo } from "./cms-seed";
import {
  BUNDLED_DATA_DIR,
  DATA_DIR,
  ensurePostgresInitialized,
  ensureWritableDir,
  getDatabaseUrl,
} from "./connection";

const BUNDLED_PROPERTIES_FILE = path.join(BUNDLED_DATA_DIR, "properties.json");
const WRITABLE_PROPERTIES_FILE = path.join(DATA_DIR, "properties.json");

const BUNDLED_BLOGS_FILE = path.join(BUNDLED_DATA_DIR, "blogs.json");
const WRITABLE_BLOGS_FILE = path.join(DATA_DIR, "blogs.json");

const WRITABLE_INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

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
// Blogs CRUD (Full Lifecycle: draft, published, scheduled, unpublished)
// ─────────────────────────────────────────────────────────────────────────────

export function sanitizeBlogSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeBlogStatus(status?: string): BlogStatus {
  if (
    status === "draft" ||
    status === "published" ||
    status === "scheduled" ||
    status === "unpublished"
  ) {
    return status;
  }
  return "published";
}

export function isBlogPubliclyVisible(post: BlogPost, nowMs = Date.now()): boolean {
  if (post.status === "published") return true;
  if (post.status === "scheduled" && post.scheduledAt) {
    const ts = Date.parse(post.scheduledAt);
    return !Number.isNaN(ts) && ts <= nowMs;
  }
  return false;
}

export function hydrateBlogDefaults(post: BlogPost): BlogPost {
  const pathUrl = `/blogs/${post.slug}`;
  const defaultSeo = createDefaultSeo({
    metaTitle: `${post.title} — Flexespaces Blog`,
    metaDescription: post.excerpt || post.title,
    path: pathUrl,
    ogImage: post.image || "/images/hero-coworking.jpg",
    ogImageAlt: post.imageAlt || post.title,
    ogType: "article",
  });
  return {
    ...post,
    categories:
      Array.isArray(post.categories) && post.categories.length > 0
        ? post.categories
        : post.category
          ? [post.category]
          : ["Workspace Insights"],
    publishedAt: post.publishedAt || post.date || new Date().toISOString(),
    updatedAt: post.updatedAt || post.publishedAt || post.date || new Date().toISOString(),
    scheduledAt: post.scheduledAt ?? null,
    autoSchemaEnabled: post.autoSchemaEnabled ?? true,
    schemas: Array.isArray(post.schemas) ? post.schemas : [],
    seo: post.seo
      ? {
          ...defaultSeo,
          ...post.seo,
          robots: {
            ...defaultSeo.robots,
            ...(post.seo.robots || {}),
          },
        }
      : defaultSeo,
    customHead: post.customHead ?? "",
    customFooter: post.customFooter ?? "",
    sitemapInclude: post.sitemapInclude ?? true,
    sitemapPriority: post.sitemapPriority ?? 0.7,
    sitemapChangefreq: post.sitemapChangefreq ?? "monthly",
  };
}

export async function getBlogs(options?: {
  publishedOnly?: boolean;
}): Promise<BlogPost[]> {
  let posts: BlogPost[];

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    // Auto-promote elapsed scheduled posts cleanly
    await pool.query(`
      UPDATE flexespaces_blogs
      SET status = 'published',
          data = jsonb_set(data, '{status}', '"published"'::jsonb),
          updated_at = NOW()
      WHERE status = 'scheduled'
        AND scheduled_at IS NOT NULL
        AND scheduled_at <= NOW()
    `);

    const res = options?.publishedOnly
      ? await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           WHERE status = 'published'
              OR (status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW())
           ORDER BY created_at DESC, id ASC`,
        )
      : await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           ORDER BY created_at DESC, id ASC`,
        );
    posts = res.rows.map((r) => hydrateBlogDefaults(r.data));
  } else {
    const parsed = await readJsonWithFallback<BlogPost[]>(
      WRITABLE_BLOGS_FILE,
      BUNDLED_BLOGS_FILE,
    );
    const rawList: BlogPost[] = Array.isArray(parsed) ? parsed : INITIAL_BLOGS;
    if (!Array.isArray(parsed)) {
      try {
        await ensureWritableDir();
        await fs.writeFile(
          WRITABLE_BLOGS_FILE,
          JSON.stringify(INITIAL_BLOGS, null, 2),
          "utf-8",
        );
      } catch {
        // Ignore
      }
    }
    posts = rawList.map(hydrateBlogDefaults);
    if (options?.publishedOnly) {
      const nowMs = Date.now();
      posts = posts.filter((b) => isBlogPubliclyVisible(b, nowMs));
    }
  }

  return posts;
}

export async function getBlogById(id: string): Promise<BlogPost | undefined> {
  const blogs = await getBlogs();
  return blogs.find((b) => b.id === id);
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
           WHERE slug = $1
             AND (status = 'published' OR (status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW()))
           LIMIT 1`,
          [slug],
        )
      : await pool.query<{ data: BlogPost }>(
          `SELECT data FROM flexespaces_blogs
           WHERE slug = $1
           LIMIT 1`,
          [slug],
        );
    return res.rows[0]?.data ? hydrateBlogDefaults(res.rows[0].data) : undefined;
  }

  const blogs = await getBlogs(options);
  return blogs.find((b) => b.slug === slug);
}

export async function createBlog(
  post: BlogPost,
  options?: { strictSlug?: boolean },
): Promise<BlogPost> {
  const baseSlug =
    sanitizeBlogSlug(post.slug || post.title || "") || `post-${Date.now()}`;
  const status = normalizeBlogStatus(post.status);
  const nowIso = new Date().toISOString();
  const scheduledAt =
    status === "scheduled" && post.scheduledAt ? post.scheduledAt : null;

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingSlugsRes = await pool.query<{ slug: string }>(
      `SELECT slug FROM flexespaces_blogs`,
    );
    const existingSlugs = new Set(existingSlugsRes.rows.map((r) => r.slug));

    if (options?.strictSlug && existingSlugs.has(baseSlug)) {
      throw new Error(`Blog slug "${baseSlug}" is already in use.`);
    }

    let candidate = baseSlug;
    let suffix = 2;
    while (existingSlugs.has(candidate)) {
      candidate = `${baseSlug}-${suffix++}`;
    }

    const created = hydrateBlogDefaults({
      ...post,
      id: post.id || `blog-${Date.now()}`,
      slug: candidate,
      status,
      scheduledAt,
      publishedAt: post.publishedAt || post.date || nowIso,
      updatedAt: post.updatedAt || nowIso,
    });

    await pool.query(
      `INSERT INTO flexespaces_blogs (id, slug, status, data, scheduled_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $5, NOW(), NOW())`,
      [
        created.id,
        created.slug,
        created.status,
        JSON.stringify(created),
        scheduledAt,
      ],
    );
    return created;
  }

  const blogs = await getBlogs();
  if (options?.strictSlug && blogs.some((b) => b.slug === baseSlug)) {
    throw new Error(`Blog slug "${baseSlug}" is already in use.`);
  }

  let candidate = baseSlug;
  let suffix = 2;
  while (blogs.some((b) => b.slug === candidate)) {
    candidate = `${baseSlug}-${suffix++}`;
  }

  const created = hydrateBlogDefaults({
    ...post,
    id: post.id || `blog-${Date.now()}`,
    slug: candidate,
    status,
    scheduledAt,
    publishedAt: post.publishedAt || post.date || nowIso,
    updatedAt: post.updatedAt || nowIso,
  });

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
  options?: { strictSlug?: boolean },
): Promise<BlogPost | null> {
  const status = normalizeBlogStatus(updated.status);
  const nowIso = new Date().toISOString();
  const scheduledAt =
    status === "scheduled" && updated.scheduledAt ? updated.scheduledAt : null;

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingRes = await pool.query<{ data: BlogPost }>(
      `SELECT data FROM flexespaces_blogs WHERE id = $1`,
      [id],
    );
    const existing = existingRes.rows[0]?.data;
    if (!existing) return null;

    const cleanSlug = sanitizeBlogSlug(updated.slug || "") || existing.slug;
    const otherSlugsRes = await pool.query<{ slug: string }>(
      `SELECT slug FROM flexespaces_blogs WHERE id <> $1`,
      [id],
    );
    const otherSlugs = new Set(otherSlugsRes.rows.map((r) => r.slug));

    if (options?.strictSlug && otherSlugs.has(cleanSlug)) {
      throw new Error(`Blog slug "${cleanSlug}" is already in use.`);
    }

    let finalSlug = cleanSlug;
    let suffix = 2;
    while (otherSlugs.has(finalSlug)) {
      finalSlug = `${cleanSlug}-${suffix++}`;
    }

    const nextPost = hydrateBlogDefaults({
      ...existing,
      ...updated,
      id: existing.id,
      slug: finalSlug,
      status,
      scheduledAt,
      publishedAt: updated.publishedAt || existing.publishedAt || updated.date || nowIso,
      updatedAt: updated.updatedAt || nowIso,
    });

    await pool.query(
      `UPDATE flexespaces_blogs
       SET slug = $2, status = $3, data = $4::jsonb, scheduled_at = $5, updated_at = NOW()
       WHERE id = $1`,
      [id, nextPost.slug, nextPost.status, JSON.stringify(nextPost), scheduledAt],
    );
    return nextPost;
  }

  const blogs = await getBlogs();
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const cleanSlug = sanitizeBlogSlug(updated.slug || "") || blogs[idx].slug;
  if (
    options?.strictSlug &&
    blogs.some((b, i) => i !== idx && b.slug === cleanSlug)
  ) {
    throw new Error(`Blog slug "${cleanSlug}" is already in use.`);
  }

  let finalSlug = cleanSlug;
  let suffix = 2;
  while (blogs.some((b, i) => i !== idx && b.slug === finalSlug)) {
    finalSlug = `${cleanSlug}-${suffix++}`;
  }

  const nextPost = hydrateBlogDefaults({
    ...blogs[idx],
    ...updated,
    id: blogs[idx].id,
    slug: finalSlug,
    status,
    scheduledAt,
    publishedAt:
      updated.publishedAt || blogs[idx].publishedAt || updated.date || nowIso,
    updatedAt: updated.updatedAt || nowIso,
  });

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

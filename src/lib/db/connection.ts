import fs from "fs/promises";
import path from "path";
import { Pool } from "pg";
import { hashPassword } from "@/lib/password";
import { INITIAL_BLOGS, INITIAL_PROPERTIES } from "@/lib/seed-data";
import type { BlogPost, MediaAsset } from "@/lib/types";
import {
  BUNDLED_IMAGE_DEFAULTS,
  DEFAULT_FAQS,
  DEFAULT_NAVIGATION,
  DEFAULT_ROBOTS_TXT,
  DEFAULT_SITE_GLOBAL,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRACKING,
  INITIAL_BLOG_TAXONOMIES,
  INITIAL_CMS_PAGES,
  INITIAL_REDIRECTS,
} from "./cms-seed";

export const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
export const DATA_DIR = process.env.DATA_DIR || BUNDLED_DATA_DIR;
export const PUBLIC_IMAGES_DIR = path.join(process.cwd(), "public", "images");

export const BUNDLED_UPLOADS_DIR = path.join(BUNDLED_DATA_DIR, "uploads");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export async function ensureWritableDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url ? url : null;
}

const globalForPg = globalThis as typeof globalThis & {
  __flexespacesPgPool?: Pool;
  __flexespacesPgInitPromise?: Promise<void> | null;
};

export function getPool(): Pool {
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
    max: 12,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  });

  globalForPg.__flexespacesPgPool = pool;
  return pool;
}

export async function readLocalJson<T>(
  filename: string,
  fallback: T,
): Promise<T> {
  const writablePath = path.join(DATA_DIR, filename);
  const bundledPath = path.join(BUNDLED_DATA_DIR, filename);
  const candidates =
    writablePath === bundledPath ? [writablePath] : [writablePath, bundledPath];
  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      return JSON.parse(raw) as T;
    } catch {
      // Try next candidate
    }
  }
  return fallback;
}

export async function writeLocalJson<T>(
  filename: string,
  data: T,
): Promise<void> {
  await ensureWritableDir();
  const writablePath = path.join(DATA_DIR, filename);
  await fs.writeFile(writablePath, JSON.stringify(data, null, 2), "utf-8");
}

async function readBundledArray<T>(filePath: string, fallback: T[]): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as T[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback
  }
  return fallback;
}

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export async function scanDiskImagesForSeed(): Promise<MediaAsset[]> {
  const assets: MediaAsset[] = [];
  const now = new Date().toISOString();

  // 1. Scan public/images/*
  try {
    const files = await fs.readdir(PUBLIC_IMAGES_DIR);
    for (const file of files.sort()) {
      const ext = path.extname(file).toLowerCase();
      const mimeType = MIME_BY_EXT[ext];
      if (!mimeType) continue;
      const stat = await fs.stat(path.join(PUBLIC_IMAGES_DIR, file));
      if (!stat.isFile()) continue;
      const defaults = BUNDLED_IMAGE_DEFAULTS[file];
      assets.push({
        id: `media-pub-${file.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`,
        filename: file,
        originalName: file,
        url: `/images/${file}`,
        mimeType,
        sizeBytes: stat.size,
        width: null,
        height: null,
        altText:
          defaults?.altText ||
          file
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        caption: defaults?.caption || "",
        title:
          defaults?.title ||
          file
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        isFeatured: Boolean(defaults?.isFeatured),
        folder: "public",
        uploadedBy: "system",
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch {
    // Ignore missing public/images dir
  }

  // 2. Scan persistent uploads dir
  try {
    const files = await fs.readdir(UPLOADS_DIR);
    for (const file of files.sort()) {
      const ext = path.extname(file).toLowerCase();
      const mimeType = MIME_BY_EXT[ext];
      if (!mimeType) continue;
      const stat = await fs.stat(path.join(UPLOADS_DIR, file));
      if (!stat.isFile()) continue;
      assets.push({
        id: `media-up-${file.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`,
        filename: file,
        originalName: file,
        url: `/api/uploads/${file}`,
        mimeType,
        sizeBytes: stat.size,
        width: null,
        height: null,
        altText: "",
        caption: "",
        title: file.replace(/\.[^.]+$/, ""),
        isFeatured: false,
        folder: "uploads",
        uploadedBy: "admin",
        createdAt: stat.birthtime.toISOString(),
        updatedAt: stat.mtime.toISOString(),
      });
    }
  } catch {
    // Ignore if uploads dir doesn't exist yet
  }

  return assets;
}

export async function ensurePostgresInitialized(): Promise<Pool> {
  const pool = getPool();

  if (!globalForPg.__flexespacesPgInitPromise) {
    globalForPg.__flexespacesPgInitPromise = (async () => {
      // Core tables (existing + new Enterprise CMS & SEO tables)
      await pool.query(`
        CREATE TABLE IF NOT EXISTS flexespaces_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS flexespaces_properties (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          sort_order INT NOT NULL DEFAULT 0,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_blogs (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          status TEXT NOT NULL DEFAULT 'published',
          data JSONB NOT NULL,
          scheduled_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE flexespaces_blogs
          ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;

        CREATE INDEX IF NOT EXISTS idx_flexespaces_blogs_status_created
          ON flexespaces_blogs (status, created_at DESC);

        CREATE TABLE IF NOT EXISTS flexespaces_inquiries (
          id TEXT PRIMARY KEY,
          source TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('admin', 'seo_manager', 'editor')),
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          last_login_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES flexespaces_users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_flexespaces_sessions_user
          ON flexespaces_sessions (user_id, expires_at);

        CREATE TABLE IF NOT EXISTS flexespaces_pages (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          parent_id TEXT REFERENCES flexespaces_pages(id) ON DELETE SET NULL,
          title TEXT NOT NULL,
          page_type TEXT NOT NULL DEFAULT 'custom',
          status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'unpublished')),
          sort_order INT NOT NULL DEFAULT 0,
          content JSONB NOT NULL,
          seo JSONB NOT NULL,
          schemas JSONB NOT NULL DEFAULT '[]'::jsonb,
          custom_head TEXT NOT NULL DEFAULT '',
          custom_footer TEXT NOT NULL DEFAULT '',
          sitemap_include BOOLEAN NOT NULL DEFAULT TRUE,
          sitemap_priority NUMERIC(2,1) NOT NULL DEFAULT 0.8,
          sitemap_changefreq TEXT NOT NULL DEFAULT 'weekly',
          is_deletable BOOLEAN NOT NULL DEFAULT TRUE,
          published_at TIMESTAMPTZ,
          created_by TEXT,
          updated_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_flexespaces_pages_status_sort
          ON flexespaces_pages (status, sort_order ASC);

        CREATE TABLE IF NOT EXISTS flexespaces_blog_taxonomies (
          id TEXT PRIMARY KEY,
          kind TEXT NOT NULL CHECK (kind IN ('category', 'tag')),
          name TEXT NOT NULL,
          slug TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE(kind, slug)
        );

        CREATE TABLE IF NOT EXISTS flexespaces_media (
          id TEXT PRIMARY KEY,
          filename TEXT NOT NULL,
          original_name TEXT NOT NULL,
          url TEXT UNIQUE NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INT NOT NULL DEFAULT 0,
          width INT,
          height INT,
          alt_text TEXT NOT NULL DEFAULT '',
          caption TEXT NOT NULL DEFAULT '',
          title TEXT NOT NULL DEFAULT '',
          is_featured BOOLEAN NOT NULL DEFAULT FALSE,
          folder TEXT NOT NULL DEFAULT 'uploads',
          uploaded_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_redirects (
          id TEXT PRIMARY KEY,
          source_path TEXT UNIQUE NOT NULL,
          target_url TEXT NOT NULL,
          status_code INT NOT NULL CHECK (status_code IN (301, 302)),
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          hits INT NOT NULL DEFAULT 0,
          notes TEXT NOT NULL DEFAULT '',
          created_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_404_logs (
          id TEXT PRIMARY KEY,
          path TEXT UNIQUE NOT NULL,
          hit_count INT NOT NULL DEFAULT 1,
          last_referrer TEXT NOT NULL DEFAULT '',
          last_user_agent TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'redirected', 'ignored')),
          redirect_id TEXT REFERENCES flexespaces_redirects(id) ON DELETE SET NULL,
          first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_by TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_revisions (
          id TEXT PRIMARY KEY,
          entity_type TEXT NOT NULL,
          entity_id TEXT NOT NULL,
          version_number INT NOT NULL,
          snapshot JSONB NOT NULL,
          change_summary TEXT NOT NULL DEFAULT '',
          created_by TEXT NOT NULL DEFAULT 'admin',
          created_by_role TEXT NOT NULL DEFAULT 'admin',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_flexespaces_revisions_entity
          ON flexespaces_revisions (entity_type, entity_id, version_number DESC);

        CREATE TABLE IF NOT EXISTS flexespaces_backups (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          backup_type TEXT NOT NULL DEFAULT 'manual',
          size_bytes INT NOT NULL DEFAULT 0,
          payload JSONB NOT NULL,
          created_by TEXT NOT NULL DEFAULT 'admin',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS flexespaces_audit_logs (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          username TEXT NOT NULL DEFAULT 'system',
          role TEXT NOT NULL DEFAULT 'admin',
          action TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_id TEXT,
          details JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_flexespaces_audit_created
          ON flexespaces_audit_logs (created_at DESC);
      `);

      // 1. Seed properties (preserved)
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
          `INSERT INTO flexespaces_meta (key, value) VALUES ('properties_seeded', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // Preserve existing v2 migration flag
      const v2Meta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'migration_v2_sector32_monthly_routes'`,
      );
      if (v2Meta.rowCount === 0) {
        await pool.query(`DELETE FROM flexespaces_properties WHERE id = 'sector-44'`);
        for (let i = 0; i < INITIAL_PROPERTIES.length; i++) {
          const prop = INITIAL_PROPERTIES[i];
          await pool.query(
            `INSERT INTO flexespaces_properties (id, slug, sort_order, data, updated_at)
             VALUES ($1, $2, $3, $4::jsonb, NOW())
             ON CONFLICT (id) DO UPDATE
             SET slug = EXCLUDED.slug, sort_order = EXCLUDED.sort_order, data = EXCLUDED.data, updated_at = NOW()`,
            [prop.id, prop.slug, i, JSON.stringify(prop)],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('migration_v2_sector32_monthly_routes', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // 2. Seed blogs (preserved)
      const blogMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'blogs_seeded'`,
      );
      if (blogMeta.rowCount === 0) {
        const blogCount = await pool.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM flexespaces_blogs`,
        );
        if (Number(blogCount.rows[0]?.count ?? 0) === 0) {
          const seedBlogs = await readBundledArray<BlogPost>(
            path.join(BUNDLED_DATA_DIR, "blogs.json"),
            INITIAL_BLOGS,
          );
          for (let i = 0; i < seedBlogs.length; i++) {
            const blog = seedBlogs[i];
            await pool.query(
              `INSERT INTO flexespaces_blogs (id, slug, status, data, created_at, updated_at)
               VALUES ($1, $2, $3, $4::jsonb, NOW() - (($5::int + 1) * INTERVAL '1 day'), NOW() - (($5::int + 1) * INTERVAL '1 day'))
               ON CONFLICT (id) DO NOTHING`,
              [blog.id, blog.slug, blog.status, JSON.stringify(blog), i],
            );
          }
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('blogs_seeded', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // 3. Bootstrap default Super Admin from env credentials if users table is empty
      const userCount = await pool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM flexespaces_users`,
      );
      if (Number(userCount.rows[0]?.count ?? 0) === 0) {
        const defaultUser = (process.env.ADMIN_USERNAME || "admin").trim();
        const defaultPass = process.env.ADMIN_PASSWORD || "admin";
        await pool.query(
          `INSERT INTO flexespaces_users (id, username, email, full_name, password_hash, role, is_active)
           VALUES ($1, $2, $3, $4, $5, 'admin', TRUE)
           ON CONFLICT (username) DO NOTHING`,
          [
            "user-admin-root",
            defaultUser,
            `${defaultUser}@flexespaces.internal`,
            "Primary Administrator",
            hashPassword(defaultPass),
          ],
        );
      }

      // 4. Seed all 10 existing public pages once
      const pagesMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'cms_pages_seeded_v1'`,
      );
      if (pagesMeta.rowCount === 0) {
        // Insert root pages first so parent_id FKs resolve cleanly
        const ordered = [
          ...INITIAL_CMS_PAGES.filter((p) => !p.parentId),
          ...INITIAL_CMS_PAGES.filter((p) => Boolean(p.parentId)),
        ];
        for (const page of ordered) {
          await pool.query(
            `INSERT INTO flexespaces_pages (
              id, slug, parent_id, title, page_type, status, sort_order,
              content, seo, schemas, custom_head, custom_footer,
              sitemap_include, sitemap_priority, sitemap_changefreq,
              is_deletable, published_at, created_by, updated_by
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7,
              $8::jsonb, $9::jsonb, $10::jsonb, $11, $12,
              $13, $14, $15, $16, $17, $18, $19
            ) ON CONFLICT (id) DO NOTHING`,
            [
              page.id,
              page.slug,
              page.parentId,
              page.title,
              page.pageType,
              page.status,
              page.sortOrder,
              JSON.stringify(page.content),
              JSON.stringify(page.seo),
              JSON.stringify(page.schemas),
              page.customHead,
              page.customFooter,
              page.sitemapInclude,
              page.sitemapPriority,
              page.sitemapChangefreq,
              page.isDeletable,
              page.publishedAt,
              page.createdBy,
              page.updatedBy,
            ],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('cms_pages_seeded_v1', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // 5. Seed blog taxonomies once
      const taxMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'cms_taxonomies_seeded_v1'`,
      );
      if (taxMeta.rowCount === 0) {
        for (const item of INITIAL_BLOG_TAXONOMIES) {
          await pool.query(
            `INSERT INTO flexespaces_blog_taxonomies (id, kind, name, slug, description)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (kind, slug) DO NOTHING`,
            [item.id, item.kind, item.name, item.slug, item.description],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('cms_taxonomies_seeded_v1', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // 6. Seed legacy redirects once
      const redirMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'cms_redirects_seeded_v1'`,
      );
      if (redirMeta.rowCount === 0) {
        for (const rule of INITIAL_REDIRECTS) {
          await pool.query(
            `INSERT INTO flexespaces_redirects (id, source_path, target_url, status_code, is_active, hits, notes, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (source_path) DO NOTHING`,
            [
              rule.id,
              rule.sourcePath,
              rule.targetUrl,
              rule.statusCode,
              rule.isActive,
              rule.hits,
              rule.notes,
              rule.createdBy,
            ],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('cms_redirects_seeded_v1', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }

      // 7. Seed website & technical SEO settings once
      const defaultSettingsEntries: Array<[string, unknown]> = [
        ["site_global", DEFAULT_SITE_GLOBAL],
        ["navigation", DEFAULT_NAVIGATION],
        ["robots_txt", DEFAULT_ROBOTS_TXT],
        ["tracking", DEFAULT_TRACKING],
        ["global_testimonials", DEFAULT_TESTIMONIALS],
        ["global_faqs", DEFAULT_FAQS],
      ];
      for (const [key, value] of defaultSettingsEntries) {
        await pool.query(
          `INSERT INTO flexespaces_settings (key, value, updated_by)
           VALUES ($1, $2::jsonb, 'system')
           ON CONFLICT (key) DO NOTHING`,
          [key, JSON.stringify(value)],
        );
      }

      // 8. Index existing public/images & uploads into flexespaces_media once
      const mediaMeta = await pool.query<{ value: string }>(
        `SELECT value FROM flexespaces_meta WHERE key = 'cms_media_indexed_v1'`,
      );
      if (mediaMeta.rowCount === 0) {
        const scanned = await scanDiskImagesForSeed();
        for (const asset of scanned) {
          await pool.query(
            `INSERT INTO flexespaces_media (
              id, filename, original_name, url, mime_type, size_bytes,
              width, height, alt_text, caption, title, is_featured, folder, uploaded_by
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
            ON CONFLICT (url) DO NOTHING`,
            [
              asset.id,
              asset.filename,
              asset.originalName,
              asset.url,
              asset.mimeType,
              asset.sizeBytes,
              asset.width,
              asset.height,
              asset.altText,
              asset.caption,
              asset.title,
              asset.isFeatured,
              asset.folder,
              asset.uploadedBy,
            ],
          );
        }
        await pool.query(
          `INSERT INTO flexespaces_meta (key, value) VALUES ('cms_media_indexed_v1', 'true') ON CONFLICT (key) DO NOTHING`,
        );
      }
    })().catch((err) => {
      globalForPg.__flexespacesPgInitPromise = null;
      throw err;
    });
  }

  await globalForPg.__flexespacesPgInitPromise;
  return pool;
}

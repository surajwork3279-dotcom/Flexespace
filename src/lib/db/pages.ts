import crypto from "crypto";
import type { CmsPage, PageStatus } from "@/lib/types";
import { createDefaultSeo, INITIAL_CMS_PAGES } from "./cms-seed";
import {
  ensurePostgresInitialized,
  getDatabaseUrl,
  readLocalJson,
  writeLocalJson,
} from "./connection";

const LOCAL_PAGES_FILE = "cms_pages.json";

const RESERVED_PREFIXES = [
  "/admin",
  "/api",
  "/_next",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/icon.svg",
  "/favicon.ico",
];

export function normalizePageSlug(raw: string): string {
  const trimmed = (raw || "").trim().toLowerCase();
  if (!trimmed || trimmed === "/") return "/";
  const parts = trimmed
    .split("/")
    .map((seg) =>
      seg
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, ""),
    )
    .filter(Boolean);
  if (parts.length === 0) return "/";
  return `/${parts.join("/")}`;
}

export function isReservedSlug(slug: string): boolean {
  const normalized = normalizePageSlug(slug);
  return RESERVED_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

function mapPgPage(row: Record<string, unknown>): CmsPage {
  return {
    id: String(row.id),
    slug: String(row.slug),
    parentId: row.parent_id ? String(row.parent_id) : null,
    title: String(row.title),
    pageType: row.page_type as CmsPage["pageType"],
    status: row.status as PageStatus,
    sortOrder: Number(row.sort_order ?? 0),
    content: row.content as CmsPage["content"],
    seo: row.seo as CmsPage["seo"],
    schemas: Array.isArray(row.schemas)
      ? (row.schemas as CmsPage["schemas"])
      : [],
    customHead: String(row.custom_head ?? ""),
    customFooter: String(row.custom_footer ?? ""),
    sitemapInclude: Boolean(row.sitemap_include ?? true),
    sitemapPriority: Number(row.sitemap_priority ?? 0.8),
    sitemapChangefreq:
      (row.sitemap_changefreq as CmsPage["sitemapChangefreq"]) || "weekly",
    isDeletable: Boolean(row.is_deletable ?? true),
    publishedAt: row.published_at
      ? new Date(String(row.published_at)).toISOString()
      : null,
    createdBy: row.created_by ? String(row.created_by) : null,
    updatedBy: row.updated_by ? String(row.updated_by) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

async function getLocalPagesSeeded(): Promise<CmsPage[]> {
  const existing = await readLocalJson<CmsPage[]>(LOCAL_PAGES_FILE, []);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  await writeLocalJson(LOCAL_PAGES_FILE, INITIAL_CMS_PAGES);
  return INITIAL_CMS_PAGES;
}

export async function listPages(options?: {
  publishedOnly?: boolean;
}): Promise<CmsPage[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = options?.publishedOnly
      ? await pool.query(
          `SELECT * FROM flexespaces_pages WHERE status = 'published' ORDER BY sort_order ASC, created_at ASC`,
        )
      : await pool.query(
          `SELECT * FROM flexespaces_pages ORDER BY sort_order ASC, created_at ASC`,
        );
    return res.rows.map(mapPgPage);
  }

  const pages = await getLocalPagesSeeded();
  const sorted = [...pages].sort((a, b) => a.sortOrder - b.sortOrder);
  return options?.publishedOnly
    ? sorted.filter((p) => p.status === "published")
    : sorted;
}

export async function getPageById(id: string): Promise<CmsPage | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT * FROM flexespaces_pages WHERE id = $1 LIMIT 1`,
      [id],
    );
    return res.rows[0] ? mapPgPage(res.rows[0]) : null;
  }

  const pages = await getLocalPagesSeeded();
  return pages.find((p) => p.id === id) || null;
}

export async function getPageBySlug(
  slug: string,
  options?: { publishedOnly?: boolean },
): Promise<CmsPage | null> {
  const normalized = normalizePageSlug(slug);

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = options?.publishedOnly
      ? await pool.query(
          `SELECT * FROM flexespaces_pages WHERE slug = $1 AND status = 'published' LIMIT 1`,
          [normalized],
        )
      : await pool.query(
          `SELECT * FROM flexespaces_pages WHERE slug = $1 LIMIT 1`,
          [normalized],
        );
    return res.rows[0] ? mapPgPage(res.rows[0]) : null;
  }

  const pages = await getLocalPagesSeeded();
  return (
    pages.find(
      (p) =>
        normalizePageSlug(p.slug) === normalized &&
        (!options?.publishedOnly || p.status === "published"),
    ) || null
  );
}

export async function checkSlugAvailability(
  rawSlug: string,
  excludePageId?: string,
): Promise<{ available: boolean; normalized: string; reason?: string }> {
  const normalized = normalizePageSlug(rawSlug);
  if (isReservedSlug(normalized)) {
    return {
      available: false,
      normalized,
      reason: `URL path "${normalized}" is reserved by the application.`,
    };
  }

  const pages = await listPages();
  const duplicatePage = pages.find(
    (p) => normalizePageSlug(p.slug) === normalized && p.id !== excludePageId,
  );
  if (duplicatePage) {
    return {
      available: false,
      normalized,
      reason: `URL "${normalized}" is already used by page "${duplicatePage.title}".`,
    };
  }

  return { available: true, normalized };
}

export async function createPage(
  input: Partial<CmsPage> & { title: string; slug: string },
  actorUsername: string,
): Promise<CmsPage> {
  const check = await checkSlugAvailability(input.slug);
  if (!check.available) {
    throw new Error(check.reason || "Duplicate or invalid URL slug.");
  }

  const now = new Date().toISOString();
  const pages = await listPages();
  const status: PageStatus =
    input.status === "published" || input.status === "unpublished"
      ? input.status
      : "draft";

  const page: CmsPage = {
    id: input.id || `page-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    slug: check.normalized,
    parentId: input.parentId || null,
    title: input.title.trim(),
    pageType: input.pageType || "custom",
    status,
    sortOrder: input.sortOrder ?? pages.length,
    content: input.content || {
      h1: input.title.trim(),
      subtitle: "",
      renderMode: "builder",
      sections: [],
    },
    seo:
      input.seo ||
      createDefaultSeo({
        metaTitle: `${input.title.trim()} — Flexespaces`,
        metaDescription: "",
        path: check.normalized,
      }),
    schemas: input.schemas || [],
    customHead: input.customHead || "",
    customFooter: input.customFooter || "",
    sitemapInclude: input.sitemapInclude ?? true,
    sitemapPriority: input.sitemapPriority ?? 0.8,
    sitemapChangefreq: input.sitemapChangefreq || "weekly",
    isDeletable: input.isDeletable ?? true,
    publishedAt: status === "published" ? now : null,
    createdBy: actorUsername,
    updatedBy: actorUsername,
    createdAt: now,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_pages (
        id, slug, parent_id, title, page_type, status, sort_order,
        content, seo, schemas, custom_head, custom_footer,
        sitemap_include, sitemap_priority, sitemap_changefreq,
        is_deletable, published_at, created_by, updated_by, created_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21
      )`,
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
        page.createdAt,
        page.updatedAt,
      ],
    );
    return page;
  }

  const next = [...pages, page];
  await writeLocalJson(LOCAL_PAGES_FILE, next);
  return page;
}

export async function updatePageById(
  id: string,
  patch: Partial<CmsPage>,
  actorUsername: string,
): Promise<CmsPage | null> {
  const existing = await getPageById(id);
  if (!existing) return null;

  let nextSlug = existing.slug;
  if (typeof patch.slug === "string" && patch.slug.trim()) {
    const normalized = normalizePageSlug(patch.slug);
    if (normalized !== existing.slug) {
      if (!existing.isDeletable && existing.slug === "/") {
        throw new Error("The Home page root slug '/' cannot be changed.");
      }
      const check = await checkSlugAvailability(normalized, id);
      if (!check.available) {
        throw new Error(check.reason || "Duplicate URL slug.");
      }
      nextSlug = check.normalized;
    }
  }

  const now = new Date().toISOString();
  const nextStatus: PageStatus = patch.status || existing.status;
  const publishedAt =
    nextStatus === "published"
      ? existing.publishedAt || now
      : existing.publishedAt;

  const updated: CmsPage = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: nextSlug,
    isDeletable: existing.isDeletable,
    pageType: existing.pageType,
    status: nextStatus,
    publishedAt,
    updatedBy: actorUsername,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `UPDATE flexespaces_pages SET
        slug = $2,
        parent_id = $3,
        title = $4,
        status = $5,
        sort_order = $6,
        content = $7::jsonb,
        seo = $8::jsonb,
        schemas = $9::jsonb,
        custom_head = $10,
        custom_footer = $11,
        sitemap_include = $12,
        sitemap_priority = $13,
        sitemap_changefreq = $14,
        published_at = $15,
        updated_by = $16,
        updated_at = $17
       WHERE id = $1`,
      [
        updated.id,
        updated.slug,
        updated.parentId,
        updated.title,
        updated.status,
        updated.sortOrder,
        JSON.stringify(updated.content),
        JSON.stringify(updated.seo),
        JSON.stringify(updated.schemas),
        updated.customHead,
        updated.customFooter,
        updated.sitemapInclude,
        updated.sitemapPriority,
        updated.sitemapChangefreq,
        updated.publishedAt,
        updated.updatedBy,
        updated.updatedAt,
      ],
    );
    return updated;
  }

  const pages = await getLocalPagesSeeded();
  const idx = pages.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  pages[idx] = updated;
  await writeLocalJson(LOCAL_PAGES_FILE, pages);
  return updated;
}

export async function duplicatePageById(
  id: string,
  actorUsername: string,
): Promise<CmsPage | null> {
  const source = await getPageById(id);
  if (!source) return null;

  const baseSlug = source.slug === "/" ? "/home-copy" : `${source.slug}-copy`;
  let candidate = baseSlug;
  let suffix = 2;
  while (!(await checkSlugAvailability(candidate)).available) {
    candidate = `${baseSlug}-${suffix++}`;
  }

  return createPage(
    {
      title: `${source.title} (Copy)`,
      slug: candidate,
      parentId: source.parentId,
      pageType: "custom",
      status: "draft",
      content: {
        ...JSON.parse(JSON.stringify(source.content)),
        renderMode: "builder",
      },
      seo: {
        ...JSON.parse(JSON.stringify(source.seo)),
        autoCanonical: true,
      },
      schemas: JSON.parse(JSON.stringify(source.schemas)),
      customHead: "",
      customFooter: "",
      sitemapInclude: source.sitemapInclude,
      sitemapPriority: source.sitemapPriority,
      sitemapChangefreq: source.sitemapChangefreq,
      isDeletable: true,
    },
    actorUsername,
  );
}

export async function deletePageById(
  id: string,
): Promise<{ ok: boolean; error?: string; deletedPage?: CmsPage }> {
  const existing = await getPageById(id);
  if (!existing) return { ok: false, error: "Page not found." };
  if (!existing.isDeletable) {
    return {
      ok: false,
      error: `Core page "${existing.title}" (${existing.slug}) is protected and cannot be deleted.`,
    };
  }

  const pages = await listPages();
  const hasChildren = pages.some((p) => p.parentId === id);
  if (hasChildren) {
    return {
      ok: false,
      error:
        "This page has child subpages. Reassign or delete child subpages before deleting this page.",
    };
  }

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(`DELETE FROM flexespaces_pages WHERE id = $1`, [id]);
    return { ok: true, deletedPage: existing };
  }

  await writeLocalJson(
    LOCAL_PAGES_FILE,
    pages.filter((p) => p.id !== id),
  );
  return { ok: true, deletedPage: existing };
}

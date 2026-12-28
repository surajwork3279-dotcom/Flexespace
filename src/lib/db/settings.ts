import crypto from "crypto";
import type {
  BlogTaxonomyItem,
  FaqItem,
  InquirySubmission,
  NavigationSettings,
  RobotsTxtSettings,
  SiteGlobalSettings,
  TestimonialItem,
  TrackingSettings,
} from "@/lib/types";
import {
  DEFAULT_FAQS,
  DEFAULT_NAVIGATION,
  DEFAULT_ROBOTS_TXT,
  DEFAULT_SITE_GLOBAL,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRACKING,
  INITIAL_BLOG_TAXONOMIES,
} from "./cms-seed";
import {
  ensurePostgresInitialized,
  getDatabaseUrl,
  readLocalJson,
  writeLocalJson,
} from "./connection";

const LOCAL_SETTINGS_FILE = "cms_settings.json";
const LOCAL_TAXONOMIES_FILE = "cms_taxonomies.json";
const LOCAL_INQUIRIES_FILE = "inquiries.json";

export type SettingKey =
  | "site_global"
  | "navigation"
  | "robots_txt"
  | "tracking"
  | "global_testimonials"
  | "global_faqs";

export interface AllSettingsBundle {
  site_global: SiteGlobalSettings;
  navigation: NavigationSettings;
  robots_txt: RobotsTxtSettings;
  tracking: TrackingSettings;
  global_testimonials: TestimonialItem[];
  global_faqs: FaqItem[];
}

const SETTINGS_DEFAULTS: AllSettingsBundle = {
  site_global: DEFAULT_SITE_GLOBAL,
  navigation: DEFAULT_NAVIGATION,
  robots_txt: DEFAULT_ROBOTS_TXT,
  tracking: DEFAULT_TRACKING,
  global_testimonials: DEFAULT_TESTIMONIALS,
  global_faqs: DEFAULT_FAQS,
};

export async function getSetting<K extends SettingKey>(
  key: K,
): Promise<AllSettingsBundle[K]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query<{ value: AllSettingsBundle[K] }>(
      `SELECT value FROM flexespaces_settings WHERE key = $1 LIMIT 1`,
      [key],
    );
    if (res.rows[0]?.value !== undefined) {
      return res.rows[0].value;
    }
    return SETTINGS_DEFAULTS[key];
  }

  const all = await readLocalJson<Partial<AllSettingsBundle>>(
    LOCAL_SETTINGS_FILE,
    {},
  );
  if (all[key] !== undefined) {
    return all[key] as AllSettingsBundle[K];
  }
  return SETTINGS_DEFAULTS[key];
}

export async function getAllSettings(): Promise<AllSettingsBundle> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query<{ key: SettingKey; value: unknown }>(
      `SELECT key, value FROM flexespaces_settings`,
    );
    const merged: AllSettingsBundle = {
      site_global: DEFAULT_SITE_GLOBAL,
      navigation: DEFAULT_NAVIGATION,
      robots_txt: DEFAULT_ROBOTS_TXT,
      tracking: DEFAULT_TRACKING,
      global_testimonials: DEFAULT_TESTIMONIALS,
      global_faqs: DEFAULT_FAQS,
    };
    for (const row of res.rows) {
      if (row.key in merged) {
        (merged as unknown as Record<string, unknown>)[row.key] = row.value;
      }
    }
    return merged;
  }

  const local = await readLocalJson<Partial<AllSettingsBundle>>(
    LOCAL_SETTINGS_FILE,
    {},
  );
  return {
    site_global: local.site_global ?? DEFAULT_SITE_GLOBAL,
    navigation: local.navigation ?? DEFAULT_NAVIGATION,
    robots_txt: local.robots_txt ?? DEFAULT_ROBOTS_TXT,
    tracking: local.tracking ?? DEFAULT_TRACKING,
    global_testimonials: local.global_testimonials ?? DEFAULT_TESTIMONIALS,
    global_faqs: local.global_faqs ?? DEFAULT_FAQS,
  };
}

export async function setSetting<K extends SettingKey>(
  key: K,
  value: AllSettingsBundle[K],
  actorUsername: string,
): Promise<AllSettingsBundle[K]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_settings (key, value, updated_by, updated_at)
       VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (key) DO UPDATE
       SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [key, JSON.stringify(value), actorUsername],
    );
    return value;
  }

  const current = await getAllSettings();
  const next: AllSettingsBundle = { ...current, [key]: value };
  await writeLocalJson(LOCAL_SETTINGS_FILE, next);
  return value;
}

// ─────────────────────────────────────────────────────────────────────────────
// Blog Categories & Tags Taxonomies
// ─────────────────────────────────────────────────────────────────────────────

function slugifyTax(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function listBlogTaxonomies(
  kind?: "category" | "tag",
): Promise<BlogTaxonomyItem[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = kind
      ? await pool.query(
          `SELECT * FROM flexespaces_blog_taxonomies WHERE kind = $1 ORDER BY name ASC`,
          [kind],
        )
      : await pool.query(
          `SELECT * FROM flexespaces_blog_taxonomies ORDER BY kind ASC, name ASC`,
        );
    return res.rows.map((r) => ({
      id: String(r.id),
      kind: r.kind as "category" | "tag",
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description ?? ""),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  let items = await readLocalJson<BlogTaxonomyItem[]>(LOCAL_TAXONOMIES_FILE, []);
  if (!Array.isArray(items) || items.length === 0) {
    items = INITIAL_BLOG_TAXONOMIES;
    await writeLocalJson(LOCAL_TAXONOMIES_FILE, items);
  }
  return kind ? items.filter((t) => t.kind === kind) : items;
}

export async function createBlogTaxonomy(input: {
  kind: "category" | "tag";
  name: string;
  slug?: string;
  description?: string;
}): Promise<BlogTaxonomyItem> {
  const name = input.name.trim();
  const slug = slugifyTax(input.slug || name) || `${input.kind}-${Date.now()}`;
  const item: BlogTaxonomyItem = {
    id: `tax-${input.kind}-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
    kind: input.kind,
    name,
    slug,
    description: (input.description || "").trim(),
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_blog_taxonomies (id, kind, name, slug, description, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [item.id, item.kind, item.name, item.slug, item.description, item.createdAt],
    );
    return item;
  }

  const items = await listBlogTaxonomies();
  if (items.some((t) => t.kind === item.kind && t.slug === item.slug)) {
    throw new Error(`A ${item.kind} with slug "${item.slug}" already exists.`);
  }
  await writeLocalJson(LOCAL_TAXONOMIES_FILE, [...items, item]);
  return item;
}

export async function deleteBlogTaxonomy(id: string): Promise<boolean> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `DELETE FROM flexespaces_blog_taxonomies WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  const items = await listBlogTaxonomies();
  const next = items.filter((t) => t.id !== id);
  if (next.length === items.length) return false;
  await writeLocalJson(LOCAL_TAXONOMIES_FILE, next);
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Inquiries List (Read for Admin Dashboard)
// ─────────────────────────────────────────────────────────────────────────────

export async function listInquiries(): Promise<InquirySubmission[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT id, source, name, email, phone, notes, created_at
       FROM flexespaces_inquiries
       ORDER BY created_at DESC
       LIMIT 200`,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      source: r.source === "careers" ? "careers" : "partner",
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone),
      notes: String(r.notes ?? ""),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  return readLocalJson<InquirySubmission[]>(LOCAL_INQUIRIES_FILE, []);
}

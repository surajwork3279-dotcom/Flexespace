import crypto from "crypto";
import type {
  BackupPayload,
  BackupRecord,
  BlogPost,
  CmsPage,
  PropertyData,
  PublicCmsUser,
  RevisionEntityType,
  RevisionRecord,
} from "@/lib/types";
import { DEFAULT_SITE_URL } from "./cms-seed";
import {
  ensurePostgresInitialized,
  getDatabaseUrl,
  readLocalJson,
  writeLocalJson,
} from "./connection";
import {
  getBlogById,
  getBlogs,
  getProperties,
  getPropertyById,
  updateBlogById,
  updateProperty,
} from "./core-entities";
import { listMediaAssets } from "./media";
import { getPageById, listPages, updatePageById } from "./pages";
import {
  AllSettingsBundle,
  getAllSettings,
  listBlogTaxonomies,
  setSetting,
  SettingKey,
} from "./settings";
import { listNotFoundLogs, listRedirects } from "./technical-seo";

const LOCAL_REVISIONS_FILE = "cms_revisions.json";
const LOCAL_BACKUPS_FILE = "cms_backups.json";

function mapPgRevision(row: Record<string, unknown>): RevisionRecord {
  return {
    id: String(row.id),
    entityType: row.entity_type as RevisionEntityType,
    entityId: String(row.entity_id),
    versionNumber: Number(row.version_number ?? 1),
    snapshot: (row.snapshot as Record<string, unknown>) || {},
    changeSummary: String(row.change_summary ?? ""),
    createdBy: String(row.created_by ?? "admin"),
    createdByRole: String(row.created_by_role ?? "admin"),
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

export async function createRevision(input: {
  entityType: RevisionEntityType;
  entityId: string;
  snapshot: unknown;
  changeSummary: string;
  actor?: PublicCmsUser | null;
}): Promise<RevisionRecord> {
  const now = new Date().toISOString();
  const createdBy = input.actor?.username ?? "system";
  const createdByRole = input.actor?.role ?? "admin";
  const snapshotObj = JSON.parse(JSON.stringify(input.snapshot)) as Record<
    string,
    unknown
  >;

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const maxRes = await pool.query<{ max_ver: number | null }>(
      `SELECT MAX(version_number)::int AS max_ver FROM flexespaces_revisions WHERE entity_type = $1 AND entity_id = $2`,
      [input.entityType, input.entityId],
    );
    const nextVer = (maxRes.rows[0]?.max_ver ?? 0) + 1;
    const rev: RevisionRecord = {
      id: `rev-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      entityType: input.entityType,
      entityId: input.entityId,
      versionNumber: nextVer,
      snapshot: snapshotObj,
      changeSummary: input.changeSummary,
      createdBy,
      createdByRole,
      createdAt: now,
    };
    await pool.query(
      `INSERT INTO flexespaces_revisions (id, entity_type, entity_id, version_number, snapshot, change_summary, created_by, created_by_role, created_at)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9)`,
      [
        rev.id,
        rev.entityType,
        rev.entityId,
        rev.versionNumber,
        JSON.stringify(rev.snapshot),
        rev.changeSummary,
        rev.createdBy,
        rev.createdByRole,
        rev.createdAt,
      ],
    );
    return rev;
  }

  const all = await readLocalJson<RevisionRecord[]>(LOCAL_REVISIONS_FILE, []);
  const matching = all.filter(
    (r) => r.entityType === input.entityType && r.entityId === input.entityId,
  );
  const nextVer =
    matching.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;
  const rev: RevisionRecord = {
    id: `rev-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    entityType: input.entityType,
    entityId: input.entityId,
    versionNumber: nextVer,
    snapshot: snapshotObj,
    changeSummary: input.changeSummary,
    createdBy,
    createdByRole,
    createdAt: now,
  };
  await writeLocalJson(LOCAL_REVISIONS_FILE, [rev, ...all].slice(0, 500));
  return rev;
}

export async function listRevisions(filter?: {
  entityType?: RevisionEntityType;
  entityId?: string;
  limit?: number;
}): Promise<RevisionRecord[]> {
  const limit = Math.min(Math.max(filter?.limit ?? 100, 1), 300);

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filter?.entityType) {
      params.push(filter.entityType);
      clauses.push(`entity_type = $${params.length}`);
    }
    if (filter?.entityId) {
      params.push(filter.entityId);
      clauses.push(`entity_id = $${params.length}`);
    }
    params.push(limit);
    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await pool.query(
      `SELECT * FROM flexespaces_revisions ${where} ORDER BY created_at DESC, version_number DESC LIMIT $${params.length}`,
      params,
    );
    return res.rows.map(mapPgRevision);
  }

  const all = await readLocalJson<RevisionRecord[]>(LOCAL_REVISIONS_FILE, []);
  return all
    .filter(
      (r) =>
        (!filter?.entityType || r.entityType === filter.entityType) &&
        (!filter?.entityId || r.entityId === filter.entityId),
    )
    .slice(0, limit);
}

export async function getRevisionById(
  id: string,
): Promise<RevisionRecord | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT * FROM flexespaces_revisions WHERE id = $1 LIMIT 1`,
      [id],
    );
    return res.rows[0] ? mapPgRevision(res.rows[0]) : null;
  }

  const all = await readLocalJson<RevisionRecord[]>(LOCAL_REVISIONS_FILE, []);
  return all.find((r) => r.id === id) || null;
}

export async function restoreRevisionById(
  id: string,
  actor: PublicCmsUser,
): Promise<{ ok: boolean; error?: string; restored?: unknown }> {
  const rev = await getRevisionById(id);
  if (!rev) return { ok: false, error: "Revision not found." };

  if (rev.entityType === "page") {
    const current = await getPageById(rev.entityId);
    if (!current) return { ok: false, error: "Target page no longer exists." };
    await createRevision({
      entityType: "page",
      entityId: current.id,
      snapshot: current,
      changeSummary: `Pre-restore safety snapshot before restoring v${rev.versionNumber}`,
      actor,
    });
    const snap = rev.snapshot as unknown as CmsPage;
    const restored = await updatePageById(
      current.id,
      {
        title: snap.title,
        status: snap.status,
        content: snap.content,
        seo: snap.seo,
        schemas: snap.schemas,
        customHead: snap.customHead,
        customFooter: snap.customFooter,
        sitemapInclude: snap.sitemapInclude,
        sitemapPriority: snap.sitemapPriority,
        sitemapChangefreq: snap.sitemapChangefreq,
      },
      actor.username,
    );
    return { ok: true, restored };
  }

  if (rev.entityType === "blog") {
    const current = await getBlogById(rev.entityId);
    if (!current) return { ok: false, error: "Target blog post no longer exists." };
    await createRevision({
      entityType: "blog",
      entityId: current.id,
      snapshot: current,
      changeSummary: `Pre-restore safety snapshot before restoring v${rev.versionNumber}`,
      actor,
    });
    const snap = rev.snapshot as unknown as BlogPost;
    const restored = await updateBlogById(current.id, snap);
    return { ok: true, restored };
  }

  if (rev.entityType === "property") {
    const propId = rev.entityId as PropertyData["id"];
    const current = await getPropertyById(propId);
    if (!current) return { ok: false, error: "Target property not found." };
    await createRevision({
      entityType: "property",
      entityId: current.id,
      snapshot: current,
      changeSummary: `Pre-restore safety snapshot before restoring v${rev.versionNumber}`,
      actor,
    });
    const snap = rev.snapshot as unknown as PropertyData;
    const restored = await updateProperty(propId, snap);
    return { ok: true, restored };
  }

  if (rev.entityType === "settings") {
    const key = rev.entityId as SettingKey;
    const allSettings = await getAllSettings();
    const current = allSettings[key];
    await createRevision({
      entityType: "settings",
      entityId: key,
      snapshot: current,
      changeSummary: `Pre-restore safety snapshot before restoring v${rev.versionNumber}`,
      actor,
    });
    const restored = await setSetting(
      key,
      rev.snapshot as unknown as AllSettingsBundle[typeof key],
      actor.username,
    );
    return { ok: true, restored };
  }

  return { ok: false, error: `Unsupported revision entity type: ${rev.entityType}` };
}

// ─────────────────────────────────────────────────────────────────────────────
// Full CMS Backup & Transactional Restore
// ─────────────────────────────────────────────────────────────────────────────

export async function buildCurrentBackupPayload(): Promise<BackupPayload> {
  const [pages, properties, blogs, blogTaxonomies, media, redirects, notFoundLogs, settings] =
    await Promise.all([
      listPages(),
      getProperties(),
      getBlogs(),
      listBlogTaxonomies(),
      listMediaAssets(),
      listRedirects(),
      listNotFoundLogs(),
      getAllSettings(),
    ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    siteUrl: settings.site_global?.siteUrl || DEFAULT_SITE_URL,
    pages,
    properties,
    blogs,
    blogTaxonomies,
    media,
    redirects,
    notFoundLogs,
    settings: settings as unknown as Record<string, unknown>,
  };
}

export async function createBackup(input: {
  label: string;
  backupType?: "manual" | "pre_restore" | "scheduled";
  createdBy: string;
}): Promise<BackupRecord> {
  const payload = await buildCurrentBackupPayload();
  const serialized = JSON.stringify(payload);
  const record: BackupRecord = {
    id: `bkp-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    label: input.label.trim() || `Manual Backup ${new Date().toLocaleDateString()}`,
    backupType: input.backupType || "manual",
    sizeBytes: Buffer.byteLength(serialized, "utf8"),
    createdBy: input.createdBy,
    createdAt: new Date().toISOString(),
    payload,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_backups (id, label, backup_type, size_bytes, payload, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)`,
      [
        record.id,
        record.label,
        record.backupType,
        record.sizeBytes,
        serialized,
        record.createdBy,
        record.createdAt,
      ],
    );
    return record;
  }

  const all = await readLocalJson<BackupRecord[]>(LOCAL_BACKUPS_FILE, []);
  await writeLocalJson(LOCAL_BACKUPS_FILE, [record, ...all].slice(0, 30));
  return record;
}

export async function listBackups(): Promise<Array<Omit<BackupRecord, "payload">>> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT id, label, backup_type, size_bytes, created_by, created_at
       FROM flexespaces_backups
       ORDER BY created_at DESC
       LIMIT 50`,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      label: String(r.label),
      backupType: r.backup_type as BackupRecord["backupType"],
      sizeBytes: Number(r.size_bytes ?? 0),
      createdBy: String(r.created_by ?? "admin"),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const all = await readLocalJson<BackupRecord[]>(LOCAL_BACKUPS_FILE, []);
  return all.map(({ payload: _omit, ...rest }) => rest);
}

export async function getBackupById(id: string): Promise<BackupRecord | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT * FROM flexespaces_backups WHERE id = $1 LIMIT 1`,
      [id],
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: String(r.id),
      label: String(r.label),
      backupType: r.backup_type as BackupRecord["backupType"],
      sizeBytes: Number(r.size_bytes ?? 0),
      createdBy: String(r.created_by ?? "admin"),
      createdAt: new Date(String(r.created_at)).toISOString(),
      payload: r.payload as BackupPayload,
    };
  }

  const all = await readLocalJson<BackupRecord[]>(LOCAL_BACKUPS_FILE, []);
  return all.find((b) => b.id === id) || null;
}

export async function deleteBackupById(id: string): Promise<boolean> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `DELETE FROM flexespaces_backups WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  const all = await readLocalJson<BackupRecord[]>(LOCAL_BACKUPS_FILE, []);
  const next = all.filter((b) => b.id !== id);
  if (next.length === all.length) return false;
  await writeLocalJson(LOCAL_BACKUPS_FILE, next);
  return true;
}

export function validateBackupPayload(input: unknown): {
  valid: boolean;
  error?: string;
  payload?: BackupPayload;
} {
  if (!input || typeof input !== "object") {
    return { valid: false, error: "Backup payload must be a JSON object." };
  }
  const obj = input as Partial<BackupPayload>;
  if (obj.schemaVersion !== 1) {
    return { valid: false, error: "Unsupported backup schemaVersion." };
  }
  if (!Array.isArray(obj.pages) || !Array.isArray(obj.blogs) || !Array.isArray(obj.properties)) {
    return {
      valid: false,
      error: "Backup payload is missing required pages, blogs, or properties arrays.",
    };
  }
  return { valid: true, payload: obj as BackupPayload };
}

export async function restoreBackupPayload(
  payload: BackupPayload,
  actorUsername: string,
): Promise<{ safetyBackupId: string }> {
  // Always capture a pre-restore safety snapshot first
  const safety = await createBackup({
    label: `Pre-Restore Safety Snapshot (${new Date().toISOString().slice(0, 16)})`,
    backupType: "pre_restore",
    createdBy: actorUsername,
  });

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Restore properties
      await client.query(`DELETE FROM flexespaces_properties`);
      for (let i = 0; i < payload.properties.length; i++) {
        const prop = payload.properties[i];
        await client.query(
          `INSERT INTO flexespaces_properties (id, slug, sort_order, data, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,NOW())`,
          [prop.id, prop.slug, i, JSON.stringify(prop)],
        );
      }

      // Restore pages (roots first so parent_id FK succeeds)
      await client.query(`DELETE FROM flexespaces_pages`);
      const orderedPages = [
        ...payload.pages.filter((p) => !p.parentId),
        ...payload.pages.filter((p) => Boolean(p.parentId)),
      ];
      for (const page of orderedPages) {
        await client.query(
          `INSERT INTO flexespaces_pages (
            id, slug, parent_id, title, page_type, status, sort_order,
            content, seo, schemas, custom_head, custom_footer,
            sitemap_include, sitemap_priority, sitemap_changefreq,
            is_deletable, published_at, created_by, updated_by, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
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
            JSON.stringify(page.schemas || []),
            page.customHead || "",
            page.customFooter || "",
            page.sitemapInclude ?? true,
            page.sitemapPriority ?? 0.8,
            page.sitemapChangefreq || "weekly",
            page.isDeletable ?? true,
            page.publishedAt,
            page.createdBy,
            actorUsername,
            page.createdAt || new Date().toISOString(),
            new Date().toISOString(),
          ],
        );
      }

      // Restore blogs
      await client.query(`DELETE FROM flexespaces_blogs`);
      for (const blog of payload.blogs) {
        await client.query(
          `INSERT INTO flexespaces_blogs (id, slug, status, data, scheduled_at, created_at, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5,NOW(),NOW())`,
          [
            blog.id,
            blog.slug,
            blog.status,
            JSON.stringify(blog),
            blog.scheduledAt || null,
          ],
        );
      }

      // Restore blog taxonomies
      if (Array.isArray(payload.blogTaxonomies)) {
        await client.query(`DELETE FROM flexespaces_blog_taxonomies`);
        for (const tax of payload.blogTaxonomies) {
          await client.query(
            `INSERT INTO flexespaces_blog_taxonomies (id, kind, name, slug, description, created_at)
             VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,
            [tax.id, tax.kind, tax.name, tax.slug, tax.description || "", tax.createdAt || new Date().toISOString()],
          );
        }
      }

      // Restore redirects & 404 logs
      if (Array.isArray(payload.redirects)) {
        await client.query(`DELETE FROM flexespaces_404_logs`);
        await client.query(`DELETE FROM flexespaces_redirects`);
        for (const rule of payload.redirects) {
          await client.query(
            `INSERT INTO flexespaces_redirects (id, source_path, target_url, status_code, is_active, hits, notes, created_by, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
            [
              rule.id,
              rule.sourcePath,
              rule.targetUrl,
              rule.statusCode,
              rule.isActive,
              rule.hits ?? 0,
              rule.notes || "",
              rule.createdBy,
              rule.createdAt || new Date().toISOString(),
              rule.updatedAt || new Date().toISOString(),
            ],
          );
        }
      }

      if (Array.isArray(payload.notFoundLogs)) {
        for (const nf of payload.notFoundLogs) {
          await client.query(
            `INSERT INTO flexespaces_404_logs (id, path, hit_count, last_referrer, last_user_agent, status, redirect_id, first_seen_at, last_seen_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (path) DO NOTHING`,
            [
              nf.id,
              nf.path,
              nf.hitCount ?? 1,
              nf.lastReferrer || "",
              nf.lastUserAgent || "",
              nf.status || "open",
              nf.redirectId || null,
              nf.firstSeenAt || new Date().toISOString(),
              nf.lastSeenAt || new Date().toISOString(),
            ],
          );
        }
      }

      // Restore media metadata
      if (Array.isArray(payload.media)) {
        await client.query(`DELETE FROM flexespaces_media`);
        for (const asset of payload.media) {
          await client.query(
            `INSERT INTO flexespaces_media (id, filename, original_name, url, mime_type, size_bytes, width, height, alt_text, caption, title, is_featured, folder, uploaded_by, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) ON CONFLICT (url) DO NOTHING`,
            [
              asset.id,
              asset.filename,
              asset.originalName,
              asset.url,
              asset.mimeType,
              asset.sizeBytes ?? 0,
              asset.width ?? null,
              asset.height ?? null,
              asset.altText || "",
              asset.caption || "",
              asset.title || "",
              Boolean(asset.isFeatured),
              asset.folder || "uploads",
              asset.uploadedBy,
              asset.createdAt || new Date().toISOString(),
              asset.updatedAt || new Date().toISOString(),
            ],
          );
        }
      }

      // Restore settings
      if (payload.settings && typeof payload.settings === "object") {
        for (const [key, value] of Object.entries(payload.settings)) {
          await client.query(
            `INSERT INTO flexespaces_settings (key, value, updated_by, updated_at)
             VALUES ($1, $2::jsonb, $3, NOW())
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [key, JSON.stringify(value), actorUsername],
          );
        }
      }

      await client.query("COMMIT");
      return { safetyBackupId: safety.id };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // Local JSON fallback restore
  await writeLocalJson("properties.json", payload.properties);
  await writeLocalJson("cms_pages.json", payload.pages);
  await writeLocalJson("blogs.json", payload.blogs);
  if (Array.isArray(payload.blogTaxonomies)) {
    await writeLocalJson("cms_taxonomies.json", payload.blogTaxonomies);
  }
  if (Array.isArray(payload.redirects)) {
    await writeLocalJson("cms_redirects.json", payload.redirects);
  }
  if (Array.isArray(payload.notFoundLogs)) {
    await writeLocalJson("cms_404_logs.json", payload.notFoundLogs);
  }
  if (Array.isArray(payload.media)) {
    await writeLocalJson("cms_media.json", payload.media);
  }
  if (payload.settings) {
    await writeLocalJson("cms_settings.json", payload.settings);
  }

  return { safetyBackupId: safety.id };
}

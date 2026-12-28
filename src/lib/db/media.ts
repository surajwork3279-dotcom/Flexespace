import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type { MediaAsset } from "@/lib/types";
import {
  ensurePostgresInitialized,
  ensureUploadsDir,
  getDatabaseUrl,
  readLocalJson,
  scanDiskImagesForSeed,
  UPLOADS_DIR,
  writeLocalJson,
} from "./connection";
import { getBlogs, getProperties, updateBlogById, updateProperty } from "./core-entities";
import { listPages, updatePageById } from "./pages";
import { getSetting, setSetting } from "./settings";

const LOCAL_MEDIA_FILE = "cms_media.json";

function mapPgMedia(row: Record<string, unknown>): MediaAsset {
  return {
    id: String(row.id),
    filename: String(row.filename),
    originalName: String(row.original_name),
    url: String(row.url),
    mimeType: String(row.mime_type),
    sizeBytes: Number(row.size_bytes ?? 0),
    width: row.width !== null && row.width !== undefined ? Number(row.width) : null,
    height: row.height !== null && row.height !== undefined ? Number(row.height) : null,
    altText: String(row.alt_text ?? ""),
    caption: String(row.caption ?? ""),
    title: String(row.title ?? ""),
    isFeatured: Boolean(row.is_featured),
    folder: String(row.folder ?? "uploads"),
    uploadedBy: row.uploaded_by ? String(row.uploaded_by) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

async function getLocalMediaSeeded(): Promise<MediaAsset[]> {
  const existing = await readLocalJson<MediaAsset[]>(LOCAL_MEDIA_FILE, []);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  const scanned = await scanDiskImagesForSeed();
  await writeLocalJson(LOCAL_MEDIA_FILE, scanned);
  return scanned;
}

export async function listMediaAssets(options?: {
  includeUsage?: boolean;
}): Promise<MediaAsset[]> {
  let assets: MediaAsset[];
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT * FROM flexespaces_media ORDER BY created_at DESC`,
    );
    assets = res.rows.map(mapPgMedia);
  } else {
    assets = await getLocalMediaSeeded();
  }

  if (!options?.includeUsage) return assets;

  const [pages, blogs, properties, siteGlobal] = await Promise.all([
    listPages(),
    getBlogs(),
    getProperties(),
    getSetting("site_global"),
  ]);

  const serializedPages = pages.map((p) => ({
    id: p.id,
    title: p.title,
    haystack: JSON.stringify({ content: p.content, seo: p.seo }),
  }));
  const serializedBlogs = blogs.map((b) => ({
    id: b.id,
    title: b.title,
    haystack: JSON.stringify({ image: b.image, blocks: b.blocks, seo: b.seo }),
  }));
  const serializedProps = properties.map((p) => ({
    id: p.id,
    title: p.name,
    haystack: JSON.stringify(p),
  }));
  const globalHaystack = JSON.stringify(siteGlobal);

  return assets.map((asset) => {
    const usedIn: Array<{ entityType: string; id: string; title: string }> = [];
    for (const p of serializedPages) {
      if (p.haystack.includes(asset.url)) {
        usedIn.push({ entityType: "page", id: p.id, title: p.title });
      }
    }
    for (const b of serializedBlogs) {
      if (b.haystack.includes(asset.url)) {
        usedIn.push({ entityType: "blog", id: b.id, title: b.title });
      }
    }
    for (const pr of serializedProps) {
      if (pr.haystack.includes(asset.url)) {
        usedIn.push({ entityType: "property", id: pr.id, title: pr.title });
      }
    }
    if (globalHaystack.includes(asset.url)) {
      usedIn.push({
        entityType: "settings",
        id: "site_global",
        title: "Global Site Settings",
      });
    }
    return {
      ...asset,
      usageCount: usedIn.length,
      usedIn,
    };
  });
}

export async function getMediaById(id: string): Promise<MediaAsset | null> {
  const list = await listMediaAssets({ includeUsage: true });
  return list.find((a) => a.id === id) || null;
}

export async function registerMediaAsset(input: {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  altText?: string;
  caption?: string;
  title?: string;
  isFeatured?: boolean;
  folder?: string;
  uploadedBy?: string | null;
}): Promise<MediaAsset> {
  const now = new Date().toISOString();
  const baseTitle =
    input.title?.trim() ||
    input.originalName
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .trim();

  const asset: MediaAsset = {
    id: `media-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    filename: input.filename,
    originalName: input.originalName,
    url: input.url,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    width: input.width ?? null,
    height: input.height ?? null,
    altText: (input.altText || "").trim(),
    caption: (input.caption || "").trim(),
    title: baseTitle || input.filename,
    isFeatured: Boolean(input.isFeatured),
    folder: input.folder || "uploads",
    uploadedBy: input.uploadedBy ?? "admin",
    createdAt: now,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_media (
        id, filename, original_name, url, mime_type, size_bytes, width, height,
        alt_text, caption, title, is_featured, folder, uploaded_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      ON CONFLICT (url) DO UPDATE SET
        alt_text = EXCLUDED.alt_text,
        caption = EXCLUDED.caption,
        title = EXCLUDED.title,
        updated_at = EXCLUDED.updated_at`,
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
        asset.createdAt,
        asset.updatedAt,
      ],
    );
    return asset;
  }

  const list = await getLocalMediaSeeded();
  await writeLocalJson(LOCAL_MEDIA_FILE, [asset, ...list]);
  return asset;
}

async function replaceUrlReferences(
  oldUrl: string,
  newUrl: string,
  actorUsername: string,
): Promise<void> {
  if (oldUrl === newUrl) return;
  const replaceInJson = <T,>(obj: T): { changed: boolean; value: T } => {
    const raw = JSON.stringify(obj);
    if (!raw.includes(oldUrl)) return { changed: false, value: obj };
    return {
      changed: true,
      value: JSON.parse(raw.split(oldUrl).join(newUrl)) as T,
    };
  };

  const [pages, blogs, properties, siteGlobal] = await Promise.all([
    listPages(),
    getBlogs(),
    getProperties(),
    getSetting("site_global"),
  ]);

  for (const page of pages) {
    const res = replaceInJson(page);
    if (res.changed) {
      await updatePageById(
        page.id,
        { content: res.value.content, seo: res.value.seo },
        actorUsername,
      );
    }
  }
  for (const blog of blogs) {
    const res = replaceInJson(blog);
    if (res.changed) {
      await updateBlogById(blog.id, res.value);
    }
  }
  for (const prop of properties) {
    const res = replaceInJson(prop);
    if (res.changed) {
      await updateProperty(prop.id, res.value);
    }
  }
  const globalRes = replaceInJson(siteGlobal);
  if (globalRes.changed) {
    await setSetting("site_global", globalRes.value, actorUsername);
  }
}

function sanitizeSafeFilename(raw: string, fallbackExt: string): string {
  const ext = path.extname(raw).toLowerCase() || fallbackExt;
  const base = path
    .basename(raw, path.extname(raw))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "image"}${ext}`;
}

export async function updateMediaAssetById(
  id: string,
  patch: {
    filename?: string;
    title?: string;
    altText?: string;
    caption?: string;
    isFeatured?: boolean;
  },
  actorUsername: string,
): Promise<MediaAsset | null> {
  const existing = await getMediaById(id);
  if (!existing) return null;

  let nextFilename = existing.filename;
  let nextUrl = existing.url;

  // Safe disk rename for uploaded assets (bundled /images/* stay immutable on disk)
  if (
    patch.filename &&
    patch.filename.trim() &&
    patch.filename.trim() !== existing.filename &&
    existing.folder === "uploads" &&
    existing.url.startsWith("/api/uploads/")
  ) {
    const ext = path.extname(existing.filename).toLowerCase() || ".jpg";
    const desired = sanitizeSafeFilename(patch.filename.trim(), ext);
    if (desired !== existing.filename) {
      await ensureUploadsDir();
      const oldDisk = path.join(UPLOADS_DIR, path.basename(existing.filename));
      let targetName = desired;
      let targetDisk = path.join(UPLOADS_DIR, targetName);
      try {
        await fs.access(targetDisk);
        // Avoid colliding with another file
        const stem = path.basename(desired, path.extname(desired));
        targetName = `${stem}-${Date.now().toString(36)}${path.extname(desired)}`;
        targetDisk = path.join(UPLOADS_DIR, targetName);
      } catch {
        // Target name is available
      }
      try {
        await fs.rename(oldDisk, targetDisk);
        nextFilename = targetName;
        nextUrl = `/api/uploads/${targetName}`;
        await replaceUrlReferences(existing.url, nextUrl, actorUsername);
      } catch {
        // Keep existing URL if file wasn't on disk
      }
    }
  }

  const now = new Date().toISOString();
  const updated: MediaAsset = {
    ...existing,
    filename: nextFilename,
    url: nextUrl,
    title: typeof patch.title === "string" ? patch.title.trim() : existing.title,
    altText:
      typeof patch.altText === "string" ? patch.altText.trim() : existing.altText,
    caption:
      typeof patch.caption === "string" ? patch.caption.trim() : existing.caption,
    isFeatured:
      typeof patch.isFeatured === "boolean"
        ? patch.isFeatured
        : existing.isFeatured,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `UPDATE flexespaces_media
       SET filename = $2, url = $3, title = $4, alt_text = $5, caption = $6, is_featured = $7, updated_at = $8
       WHERE id = $1`,
      [
        updated.id,
        updated.filename,
        updated.url,
        updated.title,
        updated.altText,
        updated.caption,
        updated.isFeatured,
        updated.updatedAt,
      ],
    );
    return updated;
  }

  const list = await getLocalMediaSeeded();
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  list[idx] = updated;
  await writeLocalJson(LOCAL_MEDIA_FILE, list);
  return updated;
}

export async function deleteMediaAssetById(
  id: string,
  options?: { force?: boolean },
): Promise<{ ok: boolean; error?: string; usageCount?: number }> {
  const existing = await getMediaById(id);
  if (!existing) return { ok: false, error: "Media asset not found." };

  const usageCount = existing.usageCount ?? 0;
  if (usageCount > 0 && !options?.force) {
    return {
      ok: false,
      usageCount,
      error: `This image is currently referenced in ${usageCount} place(s). Detach it first or confirm force deletion.`,
    };
  }

  if (existing.folder === "uploads" && existing.url.startsWith("/api/uploads/")) {
    try {
      await fs.unlink(path.join(UPLOADS_DIR, path.basename(existing.filename)));
    } catch {
      // File may already be missing on disk
    }
  }

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(`DELETE FROM flexespaces_media WHERE id = $1`, [id]);
    return { ok: true };
  }

  const list = await getLocalMediaSeeded();
  await writeLocalJson(
    LOCAL_MEDIA_FILE,
    list.filter((a) => a.id !== id),
  );
  return { ok: true };
}

import crypto from "crypto";
import type {
  NotFoundLogEntry,
  NotFoundStatus,
  RedirectRule,
  RedirectStatusCode,
} from "@/lib/types";
import { INITIAL_REDIRECTS } from "./cms-seed";
import {
  ensurePostgresInitialized,
  getDatabaseUrl,
  readLocalJson,
  writeLocalJson,
} from "./connection";

const LOCAL_REDIRECTS_FILE = "cms_redirects.json";
const LOCAL_404_FILE = "cms_404_logs.json";

export function normalizeRedirectPath(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "/";
  // Preserve absolute external targets if needed
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const clean = trimmed.split("?")[0].split("#")[0];
  const withSlash = clean.startsWith("/") ? clean : `/${clean}`;
  if (withSlash === "/") return "/";
  return withSlash.replace(/\/+$/, "").toLowerCase();
}

function mapPgRedirect(row: Record<string, unknown>): RedirectRule {
  return {
    id: String(row.id),
    sourcePath: String(row.source_path),
    targetUrl: String(row.target_url),
    statusCode: (Number(row.status_code) === 302 ? 302 : 301) as RedirectStatusCode,
    isActive: Boolean(row.is_active),
    hits: Number(row.hits ?? 0),
    notes: String(row.notes ?? ""),
    createdBy: row.created_by ? String(row.created_by) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

async function getLocalRedirectsSeeded(): Promise<RedirectRule[]> {
  const existing = await readLocalJson<RedirectRule[]>(LOCAL_REDIRECTS_FILE, []);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  await writeLocalJson(LOCAL_REDIRECTS_FILE, INITIAL_REDIRECTS);
  return INITIAL_REDIRECTS;
}

export async function listRedirects(options?: {
  activeOnly?: boolean;
}): Promise<RedirectRule[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = options?.activeOnly
      ? await pool.query(
          `SELECT * FROM flexespaces_redirects WHERE is_active = TRUE ORDER BY created_at DESC`,
        )
      : await pool.query(
          `SELECT * FROM flexespaces_redirects ORDER BY created_at DESC`,
        );
    return res.rows.map(mapPgRedirect);
  }

  const list = await getLocalRedirectsSeeded();
  return options?.activeOnly ? list.filter((r) => r.isActive) : list;
}

export async function getRedirectById(id: string): Promise<RedirectRule | null> {
  const list = await listRedirects();
  return list.find((r) => r.id === id) || null;
}

export async function createRedirect(input: {
  sourcePath: string;
  targetUrl: string;
  statusCode: RedirectStatusCode;
  isActive?: boolean;
  notes?: string;
  createdBy?: string | null;
}): Promise<RedirectRule> {
  const sourcePath = normalizeRedirectPath(input.sourcePath);
  const targetUrl = normalizeRedirectPath(input.targetUrl);
  const now = new Date().toISOString();

  const rule: RedirectRule = {
    id: `redir-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    sourcePath,
    targetUrl,
    statusCode: input.statusCode === 302 ? 302 : 301,
    isActive: input.isActive ?? true,
    hits: 0,
    notes: (input.notes || "").trim(),
    createdBy: input.createdBy ?? "admin",
    createdAt: now,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_redirects (id, source_path, target_url, status_code, is_active, hits, notes, created_by, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        rule.id,
        rule.sourcePath,
        rule.targetUrl,
        rule.statusCode,
        rule.isActive,
        rule.hits,
        rule.notes,
        rule.createdBy,
        rule.createdAt,
        rule.updatedAt,
      ],
    );
    return rule;
  }

  const list = await getLocalRedirectsSeeded();
  if (list.some((r) => r.sourcePath === sourcePath)) {
    throw new Error(`A redirect from "${sourcePath}" already exists.`);
  }
  await writeLocalJson(LOCAL_REDIRECTS_FILE, [rule, ...list]);
  return rule;
}

export async function updateRedirectById(
  id: string,
  patch: Partial<
    Pick<RedirectRule, "sourcePath" | "targetUrl" | "statusCode" | "isActive" | "notes">
  >,
): Promise<RedirectRule | null> {
  const existing = await getRedirectById(id);
  if (!existing) return null;

  const updated: RedirectRule = {
    ...existing,
    sourcePath: patch.sourcePath
      ? normalizeRedirectPath(patch.sourcePath)
      : existing.sourcePath,
    targetUrl: patch.targetUrl
      ? normalizeRedirectPath(patch.targetUrl)
      : existing.targetUrl,
    statusCode:
      patch.statusCode === 301 || patch.statusCode === 302
        ? patch.statusCode
        : existing.statusCode,
    isActive:
      typeof patch.isActive === "boolean" ? patch.isActive : existing.isActive,
    notes: typeof patch.notes === "string" ? patch.notes.trim() : existing.notes,
    updatedAt: new Date().toISOString(),
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `UPDATE flexespaces_redirects
       SET source_path = $2, target_url = $3, status_code = $4, is_active = $5, notes = $6, updated_at = $7
       WHERE id = $1`,
      [
        updated.id,
        updated.sourcePath,
        updated.targetUrl,
        updated.statusCode,
        updated.isActive,
        updated.notes,
        updated.updatedAt,
      ],
    );
    return updated;
  }

  const list = await getLocalRedirectsSeeded();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  list[idx] = updated;
  await writeLocalJson(LOCAL_REDIRECTS_FILE, list);
  return updated;
}

export async function deleteRedirectById(id: string): Promise<boolean> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `DELETE FROM flexespaces_redirects WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  const list = await getLocalRedirectsSeeded();
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  await writeLocalJson(LOCAL_REDIRECTS_FILE, next);
  return true;
}

export async function incrementRedirectHit(sourcePath: string): Promise<void> {
  const normalized = normalizeRedirectPath(sourcePath);
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `UPDATE flexespaces_redirects SET hits = hits + 1 WHERE source_path = $1`,
      [normalized],
    );
    return;
  }

  const list = await getLocalRedirectsSeeded();
  const idx = list.findIndex((r) => r.sourcePath === normalized);
  if (idx !== -1) {
    list[idx] = { ...list[idx], hits: (list[idx].hits || 0) + 1 };
    await writeLocalJson(LOCAL_REDIRECTS_FILE, list);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 404 Not-Found Logs
// ─────────────────────────────────────────────────────────────────────────────

const IGNORED_404_EXTENSIONS = [
  ".map",
  ".ico",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
  ".css",
  ".js",
  ".woff",
  ".woff2",
  ".ttf",
  ".txt",
  ".xml",
];

export function shouldRecord404Path(rawPath: string): boolean {
  const clean = normalizeRedirectPath(rawPath);
  if (!clean || clean === "/") return false;
  if (
    clean.startsWith("/_next") ||
    clean.startsWith("/api") ||
    clean.startsWith("/admin") ||
    clean.startsWith("/.well-known")
  ) {
    return false;
  }
  if (IGNORED_404_EXTENSIONS.some((ext) => clean.endsWith(ext))) {
    return false;
  }
  return true;
}

function mapPg404(row: Record<string, unknown>): NotFoundLogEntry {
  return {
    id: String(row.id),
    path: String(row.path),
    hitCount: Number(row.hit_count ?? 1),
    lastReferrer: String(row.last_referrer ?? ""),
    lastUserAgent: String(row.last_user_agent ?? ""),
    status: (row.status as NotFoundStatus) || "open",
    redirectId: row.redirect_id ? String(row.redirect_id) : null,
    firstSeenAt: new Date(String(row.first_seen_at)).toISOString(),
    lastSeenAt: new Date(String(row.last_seen_at)).toISOString(),
  };
}

export async function recordNotFoundHit(input: {
  path: string;
  referrer?: string;
  userAgent?: string;
}): Promise<NotFoundLogEntry | null> {
  if (!shouldRecord404Path(input.path)) return null;
  const cleanPath = normalizeRedirectPath(input.path);
  const referrer = (input.referrer || "").slice(0, 500);
  const userAgent = (input.userAgent || "").slice(0, 300);
  const now = new Date().toISOString();

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const id = `nf-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const res = await pool.query(
      `INSERT INTO flexespaces_404_logs (id, path, hit_count, last_referrer, last_user_agent, status, first_seen_at, last_seen_at)
       VALUES ($1, $2, 1, $3, $4, 'open', $5, $5)
       ON CONFLICT (path) DO UPDATE
       SET hit_count = flexespaces_404_logs.hit_count + 1,
           last_referrer = CASE WHEN EXCLUDED.last_referrer <> '' THEN EXCLUDED.last_referrer ELSE flexespaces_404_logs.last_referrer END,
           last_user_agent = CASE WHEN EXCLUDED.last_user_agent <> '' THEN EXCLUDED.last_user_agent ELSE flexespaces_404_logs.last_user_agent END,
           last_seen_at = EXCLUDED.last_seen_at
       RETURNING *`,
      [id, cleanPath, referrer, userAgent, now],
    );
    return res.rows[0] ? mapPg404(res.rows[0]) : null;
  }

  const logs = await readLocalJson<NotFoundLogEntry[]>(LOCAL_404_FILE, []);
  const idx = logs.findIndex((l) => l.path === cleanPath);
  if (idx !== -1) {
    const next: NotFoundLogEntry = {
      ...logs[idx],
      hitCount: logs[idx].hitCount + 1,
      lastReferrer: referrer || logs[idx].lastReferrer,
      lastUserAgent: userAgent || logs[idx].lastUserAgent,
      lastSeenAt: now,
    };
    logs[idx] = next;
    await writeLocalJson(LOCAL_404_FILE, logs);
    return next;
  }

  const created: NotFoundLogEntry = {
    id: `nf-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    path: cleanPath,
    hitCount: 1,
    lastReferrer: referrer,
    lastUserAgent: userAgent,
    status: "open",
    redirectId: null,
    firstSeenAt: now,
    lastSeenAt: now,
  };
  await writeLocalJson(LOCAL_404_FILE, [created, ...logs].slice(0, 1000));
  return created;
}

export async function listNotFoundLogs(): Promise<NotFoundLogEntry[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT * FROM flexespaces_404_logs ORDER BY hit_count DESC, last_seen_at DESC LIMIT 500`,
    );
    return res.rows.map(mapPg404);
  }

  const logs = await readLocalJson<NotFoundLogEntry[]>(LOCAL_404_FILE, []);
  return [...logs].sort(
    (a, b) =>
      b.hitCount - a.hitCount ||
      Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt),
  );
}

export async function updateNotFoundLog(
  id: string,
  patch: { status?: NotFoundStatus; redirectId?: string | null },
): Promise<NotFoundLogEntry | null> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingRes = await pool.query(
      `SELECT * FROM flexespaces_404_logs WHERE id = $1`,
      [id],
    );
    if (!existingRes.rows[0]) return null;
    const existing = mapPg404(existingRes.rows[0]);
    const nextStatus = patch.status || existing.status;
    const nextRedirectId =
      patch.redirectId !== undefined ? patch.redirectId : existing.redirectId;
    const res = await pool.query(
      `UPDATE flexespaces_404_logs SET status = $2, redirect_id = $3 WHERE id = $1 RETURNING *`,
      [id, nextStatus, nextRedirectId],
    );
    return res.rows[0] ? mapPg404(res.rows[0]) : null;
  }

  const logs = await readLocalJson<NotFoundLogEntry[]>(LOCAL_404_FILE, []);
  const idx = logs.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  const next: NotFoundLogEntry = {
    ...logs[idx],
    status: patch.status || logs[idx].status,
    redirectId:
      patch.redirectId !== undefined ? patch.redirectId : logs[idx].redirectId,
  };
  logs[idx] = next;
  await writeLocalJson(LOCAL_404_FILE, logs);
  return next;
}

export async function deleteNotFoundLog(id: string): Promise<boolean> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `DELETE FROM flexespaces_404_logs WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  const logs = await readLocalJson<NotFoundLogEntry[]>(LOCAL_404_FILE, []);
  const next = logs.filter((l) => l.id !== id);
  if (next.length === logs.length) return false;
  await writeLocalJson(LOCAL_404_FILE, next);
  return true;
}

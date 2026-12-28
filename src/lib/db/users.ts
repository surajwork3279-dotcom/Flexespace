import crypto from "crypto";
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/password";
import type {
  AuditLogEntry,
  CmsUser,
  PermissionKey,
  PublicCmsUser,
  UserRole,
} from "@/lib/types";
import {
  ensurePostgresInitialized,
  getDatabaseUrl,
  readLocalJson,
  writeLocalJson,
} from "./connection";

const LOCAL_USERS_FILE = "cms_users.json";
const LOCAL_SESSIONS_FILE = "cms_sessions.json";
const LOCAL_AUDIT_FILE = "cms_audit_logs.json";

interface LocalSessionRow {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  admin: [
    "pages:read",
    "pages:write_content",
    "pages:publish",
    "pages:delete",
    "properties:write",
    "seo:read",
    "seo:write",
    "seo:custom_code",
    "schema:read",
    "schema:write",
    "technical_seo:read",
    "technical_seo:write",
    "blogs:read",
    "blogs:write",
    "blogs:delete",
    "media:read",
    "media:write",
    "media:force_delete",
    "tracking:read",
    "tracking:write",
    "tracking:custom_scripts",
    "settings:read",
    "settings:write_global",
    "settings:write_content",
    "users:manage",
    "revisions:read",
    "revisions:restore_content",
    "revisions:restore_seo",
    "revisions:restore_all",
    "backups:manage",
    "inquiries:read",
  ],
  seo_manager: [
    "pages:read",
    "seo:read",
    "seo:write",
    "schema:read",
    "schema:write",
    "technical_seo:read",
    "technical_seo:write",
    "blogs:read",
    "blogs:write",
    "media:read",
    "media:write",
    "tracking:read",
    "tracking:write",
    "settings:read",
    "revisions:read",
    "revisions:restore_seo",
    "inquiries:read",
  ],
  editor: [
    "pages:read",
    "pages:write_content",
    "pages:publish",
    "properties:write",
    "seo:read",
    "schema:read",
    "blogs:read",
    "blogs:write",
    "blogs:delete",
    "media:read",
    "media:write",
    "settings:read",
    "settings:write_content",
    "revisions:read",
    "revisions:restore_content",
    "inquiries:read",
  ],
};

export function toPublicUser(user: CmsUser): PublicCmsUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    permissions: ROLE_PERMISSIONS[user.role] || [],
  };
}

function getDefaultLocalAdmin(): CmsUser {
  const now = new Date().toISOString();
  const username = (process.env.ADMIN_USERNAME || "admin").trim();
  const password = process.env.ADMIN_PASSWORD || "admin";
  return {
    id: "user-admin-root",
    username,
    email: `${username}@flexespaces.internal`,
    fullName: "Primary Administrator",
    passwordHash: hashPassword(password),
    role: "admin",
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

async function getLocalUsersSeeded(): Promise<CmsUser[]> {
  const existing = await readLocalJson<CmsUser[]>(LOCAL_USERS_FILE, []);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const seeded = [getDefaultLocalAdmin()];
  await writeLocalJson(LOCAL_USERS_FILE, seeded);
  return seeded;
}

function mapPgUser(row: {
  id: string;
  username: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  last_login_at: string | Date | null;
  created_at: string | Date;
  updated_at: string | Date;
}): CmsUser {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    fullName: row.full_name,
    passwordHash: row.password_hash,
    role: row.role,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at
      ? new Date(row.last_login_at).toISOString()
      : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function listUsers(): Promise<PublicCmsUser[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(`
      SELECT id, username, email, full_name, password_hash, role, is_active, last_login_at, created_at, updated_at
      FROM flexespaces_users
      ORDER BY created_at ASC
    `);
    return res.rows.map((r) => toPublicUser(mapPgUser(r)));
  }

  const users = await getLocalUsersSeeded();
  return users.map(toPublicUser);
}

export async function findUserByUsernameOrEmail(
  identifier: string,
): Promise<CmsUser | null> {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT id, username, email, full_name, password_hash, role, is_active, last_login_at, created_at, updated_at
       FROM flexespaces_users
       WHERE LOWER(username) = $1 OR LOWER(email) = $1
       LIMIT 1`,
      [clean],
    );
    return res.rows[0] ? mapPgUser(res.rows[0]) : null;
  }

  const users = await getLocalUsersSeeded();
  return (
    users.find(
      (u) =>
        u.username.toLowerCase() === clean || u.email.toLowerCase() === clean,
    ) || null
  );
}

export async function authenticateUser(
  username: string,
  password: string,
): Promise<PublicCmsUser | null> {
  const user = await findUserByUsernameOrEmail(username);
  if (!user || !user.isActive) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;

  const now = new Date().toISOString();
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `UPDATE flexespaces_users SET last_login_at = $2 WHERE id = $1`,
      [user.id, now],
    );
  } else {
    const users = await getLocalUsersSeeded();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], lastLoginAt: now };
      await writeLocalJson(LOCAL_USERS_FILE, users);
    }
  }

  return toPublicUser({ ...user, lastLoginAt: now });
}

export async function createUser(input: {
  username: string;
  email: string;
  fullName: string;
  password: string;
  role: UserRole;
  isActive?: boolean;
}): Promise<PublicCmsUser> {
  const now = new Date().toISOString();
  const user: CmsUser = {
    id: `user-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    username: input.username.trim(),
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    passwordHash: hashPassword(input.password),
    role: input.role,
    isActive: input.isActive ?? true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_users (id, username, email, full_name, password_hash, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        user.id,
        user.username,
        user.email,
        user.fullName,
        user.passwordHash,
        user.role,
        user.isActive,
        user.createdAt,
        user.updatedAt,
      ],
    );
    return toPublicUser(user);
  }

  const users = await getLocalUsersSeeded();
  if (
    users.some(
      (u) =>
        u.username.toLowerCase() === user.username.toLowerCase() ||
        u.email.toLowerCase() === user.email.toLowerCase(),
    )
  ) {
    throw new Error("A user with this username or email already exists.");
  }
  users.push(user);
  await writeLocalJson(LOCAL_USERS_FILE, users);
  return toPublicUser(user);
}

export async function updateUserById(
  id: string,
  patch: {
    email?: string;
    fullName?: string;
    role?: UserRole;
    isActive?: boolean;
    password?: string;
  },
): Promise<{ user: PublicCmsUser | null; error?: string }> {
  const all = await listUsers();
  const target = all.find((u) => u.id === id);
  if (!target) return { user: null, error: "User not found." };

  const activeAdmins = all.filter((u) => u.role === "admin" && u.isActive);
  const wouldRemoveLastAdmin =
    target.role === "admin" &&
    target.isActive &&
    activeAdmins.length <= 1 &&
    ((patch.role && patch.role !== "admin") || patch.isActive === false);

  if (wouldRemoveLastAdmin) {
    return {
      user: null,
      error: "Cannot demote or deactivate the last active Admin account.",
    };
  }

  const now = new Date().toISOString();
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const existingRes = await pool.query(
      `SELECT id, username, email, full_name, password_hash, role, is_active, last_login_at, created_at, updated_at
       FROM flexespaces_users WHERE id = $1`,
      [id],
    );
    if (!existingRes.rows[0]) return { user: null, error: "User not found." };
    const existing = mapPgUser(existingRes.rows[0]);
    const nextEmail = patch.email?.trim().toLowerCase() || existing.email;
    const nextFullName = patch.fullName?.trim() || existing.fullName;
    const nextRole = patch.role || existing.role;
    const nextActive =
      typeof patch.isActive === "boolean" ? patch.isActive : existing.isActive;
    const nextHash = patch.password
      ? hashPassword(patch.password)
      : existing.passwordHash;

    await pool.query(
      `UPDATE flexespaces_users
       SET email = $2, full_name = $3, role = $4, is_active = $5, password_hash = $6, updated_at = $7
       WHERE id = $1`,
      [id, nextEmail, nextFullName, nextRole, nextActive, nextHash, now],
    );

    if (!nextActive) {
      await pool.query(`DELETE FROM flexespaces_sessions WHERE user_id = $1`, [
        id,
      ]);
    }

    return {
      user: toPublicUser({
        ...existing,
        email: nextEmail,
        fullName: nextFullName,
        role: nextRole,
        isActive: nextActive,
        passwordHash: nextHash,
        updatedAt: now,
      }),
    };
  }

  const users = await getLocalUsersSeeded();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return { user: null, error: "User not found." };

  const existing = users[idx];
  const updated: CmsUser = {
    ...existing,
    email: patch.email?.trim().toLowerCase() || existing.email,
    fullName: patch.fullName?.trim() || existing.fullName,
    role: patch.role || existing.role,
    isActive:
      typeof patch.isActive === "boolean" ? patch.isActive : existing.isActive,
    passwordHash: patch.password
      ? hashPassword(patch.password)
      : existing.passwordHash,
    updatedAt: now,
  };
  users[idx] = updated;
  await writeLocalJson(LOCAL_USERS_FILE, users);

  if (!updated.isActive) {
    const sessions = await readLocalJson<LocalSessionRow[]>(
      LOCAL_SESSIONS_FILE,
      [],
    );
    await writeLocalJson(
      LOCAL_SESSIONS_FILE,
      sessions.filter((s) => s.userId !== id),
    );
  }

  return { user: toPublicUser(updated) };
}

export async function deleteUserById(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const all = await listUsers();
  const target = all.find((u) => u.id === id);
  if (!target) return { ok: false, error: "User not found." };

  const activeAdmins = all.filter((u) => u.role === "admin" && u.isActive);
  if (target.role === "admin" && target.isActive && activeAdmins.length <= 1) {
    return { ok: false, error: "Cannot delete the last active Admin account." };
  }

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(`DELETE FROM flexespaces_users WHERE id = $1`, [id]);
    return { ok: true };
  }

  const users = await getLocalUsersSeeded();
  await writeLocalJson(
    LOCAL_USERS_FILE,
    users.filter((u) => u.id !== id),
  );
  const sessions = await readLocalJson<LocalSessionRow[]>(
    LOCAL_SESSIONS_FILE,
    [],
  );
  await writeLocalJson(
    LOCAL_SESSIONS_FILE,
    sessions.filter((s) => s.userId !== id),
  );
  return { ok: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// Sessions
// ─────────────────────────────────────────────────────────────────────────────

export async function createUserSession(userId: string): Promise<string> {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    // Clean expired sessions opportunistically
    await pool.query(`DELETE FROM flexespaces_sessions WHERE expires_at < NOW()`);
    await pool.query(
      `INSERT INTO flexespaces_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)`,
      [tokenHash, userId, expiresAt],
    );
    return rawToken;
  }

  const sessions = await readLocalJson<LocalSessionRow[]>(
    LOCAL_SESSIONS_FILE,
    [],
  );
  const active = sessions.filter((s) => Date.parse(s.expiresAt) > Date.now());
  active.push({
    tokenHash,
    userId,
    expiresAt,
    createdAt: now.toISOString(),
  });
  await writeLocalJson(LOCAL_SESSIONS_FILE, active);
  return rawToken;
}

export async function resolveUserBySessionToken(
  rawToken: string,
): Promise<PublicCmsUser | null> {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT u.id, u.username, u.email, u.full_name, u.password_hash, u.role, u.is_active, u.last_login_at, u.created_at, u.updated_at
       FROM flexespaces_sessions s
       JOIN flexespaces_users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW() AND u.is_active = TRUE
       LIMIT 1`,
      [tokenHash],
    );
    return res.rows[0] ? toPublicUser(mapPgUser(res.rows[0])) : null;
  }

  const sessions = await readLocalJson<LocalSessionRow[]>(
    LOCAL_SESSIONS_FILE,
    [],
  );
  const match = sessions.find(
    (s) => s.tokenHash === tokenHash && Date.parse(s.expiresAt) > Date.now(),
  );
  if (!match) return null;
  const users = await getLocalUsersSeeded();
  const user = users.find((u) => u.id === match.userId && u.isActive);
  return user ? toPublicUser(user) : null;
}

export async function revokeSessionToken(rawToken: string): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(`DELETE FROM flexespaces_sessions WHERE token_hash = $1`, [
      tokenHash,
    ]);
    return;
  }

  const sessions = await readLocalJson<LocalSessionRow[]>(
    LOCAL_SESSIONS_FILE,
    [],
  );
  await writeLocalJson(
    LOCAL_SESSIONS_FILE,
    sessions.filter((s) => s.tokenHash !== tokenHash),
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Audit Logs
// ─────────────────────────────────────────────────────────────────────────────

export async function recordAuditLog(input: {
  user?: PublicCmsUser | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    userId: input.user?.id ?? null,
    username: input.user?.username ?? "system",
    role: input.user?.role ?? "admin",
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    details: input.details ?? {},
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    await pool.query(
      `INSERT INTO flexespaces_audit_logs (id, user_id, username, role, action, entity_type, entity_id, details, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
      [
        entry.id,
        entry.userId,
        entry.username,
        entry.role,
        entry.action,
        entry.entityType,
        entry.entityId,
        JSON.stringify(entry.details),
        entry.createdAt,
      ],
    );
    return;
  }

  const logs = await readLocalJson<AuditLogEntry[]>(LOCAL_AUDIT_FILE, []);
  await writeLocalJson(LOCAL_AUDIT_FILE, [entry, ...logs].slice(0, 500));
}

export async function listAuditLogs(limit = 100): Promise<AuditLogEntry[]> {
  if (getDatabaseUrl()) {
    const pool = await ensurePostgresInitialized();
    const res = await pool.query(
      `SELECT id, user_id, username, role, action, entity_type, entity_id, details, created_at
       FROM flexespaces_audit_logs
       ORDER BY created_at DESC
       LIMIT $1`,
      [Math.min(Math.max(limit, 1), 500)],
    );
    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      username: r.username,
      role: r.role,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      details: r.details || {},
      createdAt: new Date(r.created_at).toISOString(),
    }));
  }

  const logs = await readLocalJson<AuditLogEntry[]>(LOCAL_AUDIT_FILE, []);
  return logs.slice(0, limit);
}

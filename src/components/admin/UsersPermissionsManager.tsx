"use client";

import { useEffect, useState } from "react";
import type { AuditLogEntry, PublicCmsUser, UserRole } from "@/lib/types";

interface UsersPermissionsManagerProps {
  currentUser: PublicCmsUser;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function UsersPermissionsManager({
  currentUser,
  onNotify,
}: UsersPermissionsManagerProps) {
  const [users, setUsers] = useState<PublicCmsUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [tab, setTab] = useState<"users" | "matrix" | "audit">("users");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const [uRes, aRes] = await Promise.all([
      fetch("/api/users"),
      fetch("/api/audit-logs?limit=100"),
    ]);
    if (uRes.ok) {
      const d = (await uRes.json()) as { users?: PublicCmsUser[] };
      setUsers(d.users || []);
    }
    if (aRes.ok) {
      const d = (await aRes.json()) as { logs?: AuditLogEntry[] };
      setAuditLogs(d.logs || []);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleCreateUser() {
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, fullName, password, role }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to create user.", true);
        return;
      }
      setUsername("");
      setEmail("");
      setFullName("");
      setPassword("");
      await loadAll();
      onNotify("User account created.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateUser(
    id: string,
    patch: { role?: UserRole; isActive?: boolean; password?: string },
  ) {
    const res = await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      onNotify(data.error || "Update blocked.", true);
      return;
    }
    await loadAll();
    onNotify("User updated cleanly.");
  }

  async function handleDeleteUser(u: PublicCmsUser) {
    if (!window.confirm(`Delete user "${u.username}" (${u.role})?`)) return;
    const res = await fetch(`/api/users/${u.id}`, { method: "DELETE" });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      onNotify(data.error || "Could not delete user.", true);
      return;
    }
    await loadAll();
    onNotify(`Deleted user "${u.username}".`);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Users &amp; Role-Based Permissions (RBAC)
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Manage separate access for Admin, SEO Manager, and Editor roles—enforced on every server API route and UI panel.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-2">
        {(
          [
            ["users", `User Accounts (${users.length})`],
            ["matrix", "Role Permission Matrix"],
            ["audit", `Activity Audit Log (${auditLogs.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded px-3.5 py-2 font-label text-label-md ${
              tab === id
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <div className="flex flex-col gap-5">
          {/* Create User Form */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block font-label text-label-sm mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seolead"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Sharma"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seo@company.com"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="admin">Admin</option>
                <option value="seo_manager">SEO Manager</option>
                <option value="editor">Editor</option>
              </select>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleCreateUser()}
              className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 min-h-10 font-label text-label-md"
            >
              + Create User
            </button>
          </div>

          {/* Users Table */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-title text-title-md">
                        {u.fullName}{" "}
                        {u.id === currentUser.id && (
                          <span className="font-mono text-label-sm text-light-primary">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant">
                        @{u.username} · {u.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          void handleUpdateUser(u.id, {
                            role: e.target.value as UserRole,
                          })
                        }
                        className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm"
                      >
                        <option value="admin">Admin</option>
                        <option value="seo_manager">SEO Manager</option>
                        <option value="editor">Editor</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-label-sm ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {u.isActive ? "ACTIVE" : "DISABLED"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateUser(u.id, {
                              isActive: !u.isActive,
                            })
                          }
                          className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm"
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextPw = window.prompt(
                              `Enter a new password (min 6 chars) for @${u.username}:`,
                            );
                            if (nextPw) {
                              void handleUpdateUser(u.id, { password: nextPw });
                            }
                          }}
                          className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm"
                        >
                          Reset PW
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(u)}
                          className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm text-light-error"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "matrix" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase">
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">SEO Manager</th>
                <th className="px-4 py-3">Editor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {[
                ["Pages & Page Builder (Create/Edit/Publish)", "Full", "SEO/Meta Only", "Full"],
                ["Delete Pages", "Yes", "No (403)", "No (403)"],
                ["On-Page SEO (Meta, Canonical, Robots, OG, Twitter)", "Full", "Full", "Basic Meta & ALT"],
                ["Custom Head / Footer Code", "Full", "Admin-Toggleable", "No (403)"],
                ["Schema Markup (JSON-LD Editor)", "Full", "Full", "Read-only"],
                ["Technical SEO (Robots, Sitemap, Redirects, 404s)", "Full", "Full", "No (403)"],
                ["Blog Management & Scheduling", "Full", "Full (incl. SEO)", "Full"],
                ["Media Library & ALT Text", "Full", "Upload & Edit", "Upload & Edit"],
                ["Tracking & Integrations (GTM/GA4/Ads/Pixel)", "Full", "Approved IDs", "No (403)"],
                ["Website Settings (Header/Footer/Global)", "Full", "Read-only", "FAQs & Testimonials"],
                ["Users, Permissions & Full Site Backups", "Full", "No (403)", "No (403)"],
              ].map(([cap, a, s, e]) => (
                <tr key={cap}>
                  <td className="px-4 py-2.5 font-medium text-light-on-surface">{cap}</td>
                  <td className="px-4 py-2.5 text-emerald-700 font-mono text-label-sm">{a}</td>
                  <td className="px-4 py-2.5 text-light-primary font-mono text-label-sm">{s}</td>
                  <td className="px-4 py-2.5 text-light-on-surface-variant font-mono text-label-sm">{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "audit" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-mono text-label-sm">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-light-on-surface-variant">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5">
                    @{log.username} ({log.role})
                  </td>
                  <td className="px-4 py-2.5 text-light-primary">{log.action}</td>
                  <td className="px-4 py-2.5 text-light-on-surface-variant">
                    {log.entityType}
                    {log.entityId ? ` · ${log.entityId}` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

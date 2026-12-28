"use client";

import { useEffect, useState } from "react";
import type {
  BlogPost,
  CmsPage,
  NotFoundLogEntry,
  PublicCmsUser,
  RedirectAnalysisSummary,
  RedirectRule,
  RedirectStatusCode,
  RobotsTxtSettings,
  SiteGlobalSettings,
} from "@/lib/types";

interface TechnicalSeoManagerProps {
  user: PublicCmsUser;
  pages: CmsPage[];
  blogs: BlogPost[];
  siteGlobal: SiteGlobalSettings;
  robotsTxt: RobotsTxtSettings;
  onUpdateSetting: (key: "robots_txt" | "site_global", value: unknown) => Promise<boolean>;
  onPagesChanged: (next: CmsPage[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function TechnicalSeoManager({
  user,
  pages,
  blogs,
  siteGlobal,
  robotsTxt,
  onUpdateSetting,
  onPagesChanged,
  onNotify,
}: TechnicalSeoManagerProps) {
  const [tab, setTab] = useState<
    "redirects" | "404s" | "robots" | "sitemap" | "indexing"
  >("redirects");
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [analysis, setAnalysis] = useState<RedirectAnalysisSummary>({
    chains: [],
    loops: [],
    conflicts: [],
  });
  const [logs404, setLogs404] = useState<NotFoundLogEntry[]>([]);
  const [robotsDraft, setRobotsDraft] = useState<RobotsTxtSettings>(robotsTxt);
  const [saving, setSaving] = useState(false);

  // Add redirect form
  const [srcPath, setSrcPath] = useState("");
  const [tgtUrl, setTgtUrl] = useState("");
  const [statusCode, setStatusCode] = useState<RedirectStatusCode>(301);
  const [notes, setNotes] = useState("");

  // 404 one-click redirect modal
  const [resolving404, setResolving404] = useState<NotFoundLogEntry | null>(null);
  const [resolveTarget, setResolveTarget] = useState("/coworking");
  const [resolveCode, setResolveCode] = useState<RedirectStatusCode>(301);

  const canWrite = user.permissions.includes("technical_seo:write");

  async function loadRedirects() {
    const res = await fetch("/api/redirects");
    if (res.ok) {
      const d = (await res.json()) as {
        redirects?: RedirectRule[];
        analysis?: RedirectAnalysisSummary;
      };
      setRedirects(d.redirects || []);
      if (d.analysis) setAnalysis(d.analysis);
    }
  }

  async function load404s() {
    const res = await fetch("/api/404-logs");
    if (res.ok) {
      const d = (await res.json()) as { logs?: NotFoundLogEntry[] };
      setLogs404(d.logs || []);
    }
  }

  useEffect(() => {
    void loadRedirects();
    void load404s();
  }, []);

  useEffect(() => {
    setRobotsDraft(robotsTxt);
  }, [robotsTxt]);

  async function handleAddRedirect() {
    if (!srcPath.trim() || !tgtUrl.trim()) {
      onNotify("Source path and target URL are required.", true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourcePath: srcPath.trim(),
          targetUrl: tgtUrl.trim(),
          statusCode,
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to add redirect.", true);
        return;
      }
      setSrcPath("");
      setTgtUrl("");
      setNotes("");
      await loadRedirects();
      onNotify("Redirect rule saved and active.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleRedirect(rule: RedirectRule) {
    const res = await fetch(`/api/redirects/${rule.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !rule.isActive }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      onNotify(data.error || "Could not update redirect.", true);
      return;
    }
    await loadRedirects();
    onNotify(`Redirect ${!rule.isActive ? "enabled" : "disabled"}.`);
  }

  async function handleDeleteRedirect(id: string) {
    const res = await fetch(`/api/redirects/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadRedirects();
      onNotify("Redirect removed.");
    }
  }

  async function handleFlattenChains(redirectId?: string) {
    setSaving(true);
    try {
      const res = await fetch("/api/redirects/flatten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(redirectId ? { redirectId } : {}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        flattenedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        onNotify(data.error || "Could not flatten chains.", true);
        return;
      }
      await loadRedirects();
      onNotify(`Flattened ${data.flattenedCount || 0} redirect chain(s).`);
    } finally {
      setSaving(false);
    }
  }

  async function handleResolve404() {
    if (!resolving404) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/404-logs/${resolving404.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: resolveTarget.trim(),
          statusCode: resolveCode,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Could not create redirect from 404.", true);
        return;
      }
      setResolving404(null);
      await Promise.all([load404s(), loadRedirects()]);
      onNotify(`Created ${resolveCode} redirect for ${resolving404.path}.`);
    } finally {
      setSaving(false);
    }
  }

  async function handle404Status(id: string, status: "open" | "ignored") {
    const res = await fetch(`/api/404-logs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await load404s();
      onNotify(`404 entry marked ${status}.`);
    }
  }

  async function handleQuickIndexToggle(page: CmsPage, nextIndex: boolean) {
    const res = await fetch(`/api/pages/${page.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seo: {
          ...page.seo,
          robots: { ...(page.seo.robots || { follow: true }), index: nextIndex },
        },
        changeSummary: `Set robots indexing to ${nextIndex ? "index" : "noindex"}`,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; page?: CmsPage };
    if (res.ok && data.page) {
      onPagesChanged(pages.map((p) => (p.id === data.page!.id ? data.page! : p)));
      onNotify(
        `"${page.title}" set to ${nextIndex ? "INDEX" : "NOINDEX"} (sitemap synced).`,
      );
    }
  }

  async function handleQuickSitemapToggle(page: CmsPage, include: boolean) {
    const res = await fetch(`/api/pages/${page.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sitemapInclude: include,
        changeSummary: `${include ? "Included" : "Excluded"} "${page.slug}" in XML Sitemap`,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; page?: CmsPage };
    if (res.ok && data.page) {
      onPagesChanged(pages.map((p) => (p.id === data.page!.id ? data.page! : p)));
      onNotify(`Updated XML Sitemap inclusion for ${page.slug}.`);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Technical SEO Management
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Control 301/302 Redirects with chain &amp; loop protection, 404 Monitor, Robots.txt, XML Sitemap, and Indexing directives.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-2">
        {(
          [
            ["redirects", `Redirect Manager (${redirects.length})`, "alt_route"],
            [
              "404s",
              `404 Monitor (${logs404.filter((l) => l.status === "open").length} open)`,
              "link_off",
            ],
            ["robots", "Robots.txt", "smart_toy"],
            ["sitemap", "XML Sitemap", "account_tree"],
            ["indexing", "Indexing Controls", "manage_search"],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-label text-label-md ${
              tab === id
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Redirect Manager */}
      {tab === "redirects" && (
        <div className="flex flex-col gap-5">
          {/* Chain & Conflict Alerts */}
          {(analysis.chains.length > 0 || analysis.conflicts.length > 0) && (
            <div className="rounded-lg bg-amber-50 border border-amber-300 p-4 flex flex-col gap-2">
              {analysis.chains.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-body text-body-sm text-amber-900">
                    <strong>
                      {analysis.chains.length} Redirect Chain(s) detected:
                    </strong>{" "}
                    {analysis.chains
                      .map((c) => c.hops.join(" → "))
                      .join(" | ")}
                  </div>
                  {canWrite && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleFlattenChains()}
                      className="rounded bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 font-label text-label-sm"
                    >
                      Flatten All Chains
                    </button>
                  )}
                </div>
              )}
              {analysis.conflicts.length > 0 && (
                <div className="font-body text-body-sm text-amber-900">
                  <strong>Live URL Conflict(s):</strong>{" "}
                  {analysis.conflicts
                    .map(
                      (c) =>
                        `${c.sourcePath} overlaps published ${c.conflictType} "${c.conflictTitle}"`,
                    )
                    .join("; ")}
                </div>
              )}
            </div>
          )}

          {/* Create Redirect Form */}
          {canWrite && (
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="block font-label text-label-sm mb-1">
                  Source Path
                </label>
                <input
                  type="text"
                  value={srcPath}
                  onChange={(e) => setSrcPath(e.target.value)}
                  placeholder="/old-page-url"
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block font-label text-label-sm mb-1">
                  Destination URL
                </label>
                <input
                  type="text"
                  value={tgtUrl}
                  onChange={(e) => setTgtUrl(e.target.value)}
                  placeholder="/coworking/sector-32 or https://..."
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-label text-label-sm mb-1">
                  HTTP Code
                </label>
                <select
                  value={statusCode}
                  onChange={(e) =>
                    setStatusCode(Number(e.target.value) === 302 ? 302 : 301)
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                >
                  <option value={301}>301 Permanent</option>
                  <option value={302}>302 Temporary</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleAddRedirect()}
                  className="w-full rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 min-h-10 font-label text-label-md"
                >
                  + Add Redirect Rule
                </button>
              </div>
              <div className="md:col-span-12">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional internal note (e.g., Q4 URL restructuring)"
                  className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                />
              </div>
            </div>
          )}

          {/* Redirects Table */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">Source → Destination</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Hits</th>
                  <th className="px-4 py-3">Health</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {redirects.map((r) => {
                  const chain = analysis.chains.find((c) => c.redirectId === r.id);
                  return (
                    <tr key={r.id}>
                      <td className="px-4 py-3">
                        <div className="font-mono text-body-sm text-light-on-surface">
                          {r.sourcePath}{" "}
                          <span className="text-light-primary">→</span>{" "}
                          {r.targetUrl}
                        </div>
                        {r.notes && (
                          <div className="font-body text-body-sm text-light-on-surface-variant">
                            {r.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-label-md">
                        {r.statusCode}
                      </td>
                      <td className="px-4 py-3 font-mono text-label-md tabular-nums">
                        {r.hits}
                      </td>
                      <td className="px-4 py-3">
                        {chain ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-mono text-label-sm">
                            CHAIN ({chain.hops.length - 1} hops)
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-label-sm">
                            {r.isActive ? "ACTIVE" : "PAUSED"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {chain && canWrite && (
                            <button
                              type="button"
                              onClick={() => void handleFlattenChains(r.id)}
                              className="rounded border border-amber-500 text-amber-900 px-2.5 py-1 font-label text-label-sm"
                            >
                              Flatten
                            </button>
                          )}
                          {canWrite && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleToggleRedirect(r)}
                                className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm hover:border-light-primary"
                              >
                                {r.isActive ? "Pause" : "Enable"}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteRedirect(r.id)}
                                className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm text-light-error hover:border-light-error"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 404 Monitor */}
      {tab === "404s" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="px-4 py-3">Not-Found URL Path</th>
                <th className="px-4 py-3">Hits</th>
                <th className="px-4 py-3">Last Seen</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {logs404.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    Zero 404 hits recorded yet. Broken URLs hit by visitors or crawlers appear here automatically.
                  </td>
                </tr>
              ) : (
                logs404.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-body-sm text-light-on-surface">
                        {log.path}
                      </div>
                      {log.lastReferrer && (
                        <div className="font-body text-body-sm text-light-on-surface-variant truncate max-w-md">
                          Ref: {log.lastReferrer}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-md tabular-nums">
                      {log.hitCount}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                      {new Date(log.lastSeenAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-mono text-label-sm uppercase ${
                          log.status === "open"
                            ? "bg-light-error-container text-light-error"
                            : log.status === "redirected"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canWrite && (
                        <div className="inline-flex items-center gap-1.5">
                          {log.status !== "redirected" && (
                            <button
                              type="button"
                              onClick={() => {
                                setResolving404(log);
                                setResolveTarget("/coworking");
                                setResolveCode(301);
                              }}
                              className="rounded bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm hover:bg-light-primary-hover"
                            >
                              Create Redirect
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              void handle404Status(
                                log.id,
                                log.status === "ignored" ? "open" : "ignored",
                              )
                            }
                            className="rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm"
                          >
                            {log.status === "ignored" ? "Reopen" : "Ignore"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: Robots.txt */}
      {tab === "robots" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <select
                disabled={!canWrite}
                value={robotsDraft.mode}
                onChange={(e) =>
                  setRobotsDraft({
                    ...robotsDraft,
                    mode: e.target.value === "custom" ? "custom" : "structured",
                  })
                }
                className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="structured">Structured Crawler Rules</option>
                <option value="custom">Custom Raw robots.txt Rules</option>
              </select>
              <label className="inline-flex items-center gap-2 font-label text-label-sm">
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={robotsDraft.includeSitemap}
                  onChange={(e) =>
                    setRobotsDraft({
                      ...robotsDraft,
                      includeSitemap: e.target.checked,
                    })
                  }
                />
                <span>Include Sitemap Directive</span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-light-outline-variant px-3 py-2 font-label text-label-sm hover:border-light-primary"
              >
                View Live /robots.txt
              </a>
              {canWrite && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    await onUpdateSetting("robots_txt", robotsDraft);
                    setSaving(false);
                  }}
                  className="rounded bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md"
                >
                  Save robots.txt
                </button>
              )}
            </div>
          </div>

          {robotsDraft.mode === "structured" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {robotsDraft.rules.map((rule, idx) => (
                <div
                  key={`${rule.userAgent}-${idx}`}
                  className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-label-md text-light-on-surface">
                      User-agent: {rule.userAgent}
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant">
                      Allow: {rule.allow.join(", ") || "—"} | Disallow:{" "}
                      {rule.disallow.join(", ") || "—"}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!canWrite}
                    checked={rule.enabled}
                    onChange={(e) => {
                      const next = [...robotsDraft.rules];
                      next[idx] = { ...rule, enabled: e.target.checked };
                      setRobotsDraft({ ...robotsDraft, rules: next });
                    }}
                    className="rounded border-light-outline-variant text-light-primary"
                  />
                </div>
              ))}
            </div>
          ) : (
            <textarea
              rows={12}
              disabled={!canWrite}
              value={robotsDraft.customRawText}
              onChange={(e) =>
                setRobotsDraft({ ...robotsDraft, customRawText: e.target.value })
              }
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-3 font-mono text-body-sm"
            />
          )}
        </div>
      )}

      {/* TAB 4: XML Sitemap */}
      {tab === "sitemap" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg bg-light-surface border border-light-outline-variant p-4">
            <div className="font-body text-body-sm text-light-on-surface-variant">
              Dynamic XML Sitemap automatically excludes drafts, scheduled future posts, and{" "}
              <code>noindex</code> URLs.
            </div>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-4 py-2 font-label text-label-md shrink-0"
            >
              Open Live /sitemap.xml
            </a>
          </div>
          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">In Sitemap?</th>
                  <th className="px-4 py-3">Priority / Freq</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {pages.map((p) => {
                  const eligible =
                    p.status === "published" &&
                    p.sitemapInclude !== false &&
                    p.seo.robots?.index !== false;
                  const reason =
                    p.status !== "published"
                      ? `Excluded (${p.status})`
                      : p.seo.robots?.index === false
                        ? "Excluded (noindex)"
                        : !p.sitemapInclude
                          ? "Manually excluded"
                          : "Included";
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono text-body-sm text-light-primary">
                        {p.slug}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-label-sm">
                        {reason}
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          disabled={!canWrite}
                          checked={p.sitemapInclude !== false}
                          onChange={(e) =>
                            void handleQuickSitemapToggle(p, e.target.checked)
                          }
                        />
                        <span
                          className={`ml-2 font-mono text-label-sm ${
                            eligible ? "text-emerald-700" : "text-light-on-surface-variant"
                          }`}
                        >
                          {eligible ? "LIVE" : "OUT"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-label-sm">
                        {p.sitemapPriority} · {p.sitemapChangefreq}
                      </td>
                    </tr>
                  );
                })}
                {blogs.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-2.5 font-mono text-body-sm text-light-primary">
                      /blogs/{b.slug}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-label-sm">
                      Blog ({b.status})
                    </td>
                    <td className="px-4 py-2.5 font-mono text-label-sm">
                      {b.status === "published" &&
                      b.sitemapInclude !== false &&
                      b.seo?.robots?.index !== false
                        ? "LIVE"
                        : "OUT"}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-label-sm">
                      {b.sitemapPriority ?? 0.7} · {b.sitemapChangefreq ?? "monthly"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: Indexing Controls */}
      {tab === "indexing" && (
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-title text-title-md text-light-on-surface">
                Global Search Engine Visibility Guard
              </h4>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                When enabled, emits <code>Disallow: /</code> in robots.txt and{" "}
                <code>noindex, nofollow</code> across all pages (useful only for staging).
              </p>
            </div>
            <label className="inline-flex items-center gap-2 font-label text-label-md">
              <input
                type="checkbox"
                disabled={user.role !== "admin"}
                checked={Boolean(siteGlobal.discourageSearchEngines)}
                onChange={(e) =>
                  void onUpdateSetting("site_global", {
                    ...siteGlobal,
                    discourageSearchEngines: e.target.checked,
                  })
                }
              />
              <span>Discourage Search Engines (Admin Only)</span>
            </label>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="px-4 py-3">Page</th>
                  <th className="px-4 py-3">Indexable</th>
                  <th className="px-4 py-3">Canonical</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {pages.map((p) => {
                  const isIndexable = p.seo?.robots?.index !== false;
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-title text-title-md">{p.title}</div>
                        <div className="font-mono text-label-sm text-light-primary">
                          {p.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => void handleQuickIndexToggle(p, !isIndexable)}
                          className={`rounded-full px-3 py-1 font-mono text-label-sm ${
                            isIndexable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-light-error-container text-light-error border border-light-error/30"
                          }`}
                        >
                          {isIndexable ? "INDEX" : "NOINDEX"}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                        {p.seo.autoCanonical !== false
                          ? "Self-referencing (Auto)"
                          : p.seo.canonicalUrl}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 404 One-Click Redirect Modal */}
      {resolving404 && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Create Redirect for 404 Path
            </h3>
            <div className="font-mono text-body-sm text-light-error bg-light-error-container/50 rounded p-3">
              From: {resolving404.path} ({resolving404.hitCount} hits)
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Pick Existing Page or Type Custom Target URL
              </label>
              <select
                value={
                  pages.some((p) => p.slug === resolveTarget) ? resolveTarget : ""
                }
                onChange={(e) => {
                  if (e.target.value) setResolveTarget(e.target.value);
                }}
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm mb-2"
              >
                <option value="">-- Select an existing page --</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} ({p.slug})
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={resolveTarget}
                onChange={(e) => setResolveTarget(e.target.value)}
                placeholder="/coworking/sector-32"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                HTTP Status Code
              </label>
              <select
                value={resolveCode}
                onChange={(e) =>
                  setResolveCode(Number(e.target.value) === 302 ? 302 : 301)
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              >
                <option value={301}>301 Permanent Redirect</option>
                <option value={302}>302 Temporary Redirect</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setResolving404(null)}
                className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleResolve404()}
                className="rounded bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md"
              >
                Create Redirect &amp; Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

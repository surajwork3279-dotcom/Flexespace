"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  CmsPage,
  FaqItem,
  PageStatus,
  PublicCmsUser,
  RedirectStatusCode,
  RevisionRecord,
  SiteGlobalSettings,
  TestimonialItem,
} from "@/lib/types";
import { JsonLdEditor } from "./JsonLdEditor";
import { MediaPickerModal } from "./MediaPickerModal";
import {
  createSectionFromTemplate,
  PageBuilderEditor,
} from "./PageBuilderEditor";
import { RedirectPromptModal } from "./RedirectPromptModal";
import { PageImageAuditRow, SeoEditorPanel } from "./SeoEditorPanel";

interface PagesManagerProps {
  user: PublicCmsUser;
  pages: CmsPage[];
  siteGlobal: SiteGlobalSettings;
  globalTestimonials: TestimonialItem[];
  globalFaqs: FaqItem[];
  initialSelectedPageId?: string | null;
  initialSubTab?: "builder" | "seo" | "schema" | "revisions";
  onPagesChanged: (nextPages: CmsPage[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function PagesManager({
  user,
  pages,
  siteGlobal,
  globalTestimonials,
  globalFaqs,
  initialSelectedPageId = null,
  initialSubTab = "builder",
  onPagesChanged,
  onNotify,
}: PagesManagerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedPageId,
  );
  const [draft, setDraft] = useState<CmsPage | null>(null);
  const [subTab, setSubTab] = useState<"builder" | "seo" | "schema" | "revisions">(
    initialSubTab,
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [saving, setSaving] = useState(false);

  // Create Page modal
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newParentId, setNewParentId] = useState("");
  const [newStatus, setNewStatus] = useState<PageStatus>("draft");
  const [slugCheck, setSlugCheck] = useState<{
    checking?: boolean;
    available?: boolean;
    reason?: string;
  }>({});

  // Safeguard Redirect modal
  const [promptState, setPromptState] = useState<{
    open: boolean;
    mode: "slug_change" | "unpublish" | "delete";
    page: CmsPage;
    newSlug?: string;
  } | null>(null);

  const [heroMediaOpen, setHeroMediaOpen] = useState(false);
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);

  const canWriteContent = user.permissions.includes("pages:write_content");
  const canDelete = user.permissions.includes("pages:delete");
  const canWriteSeo = user.permissions.includes("seo:write");
  const canWriteSchema = user.permissions.includes("schema:write");
  const canEditCustomCode =
    user.role === "admin" ||
    (user.role === "seo_manager" && siteGlobal.allowSeoManagerCustomCode);

  useEffect(() => {
    if (initialSelectedPageId) {
      const found = pages.find((p) => p.id === initialSelectedPageId);
      if (found) {
        setSelectedId(found.id);
        setDraft(JSON.parse(JSON.stringify(found)) as CmsPage);
        setSubTab(initialSubTab);
      }
    }
  }, [initialSelectedPageId, initialSubTab, pages]);

  const savedPage = useMemo(
    () => pages.find((p) => p.id === selectedId) || null,
    [pages, selectedId],
  );

  useEffect(() => {
    if (!selectedId || subTab !== "revisions") return;
    fetch(`/api/revisions?entityType=page&entityId=${encodeURIComponent(selectedId)}`)
      .then((r) => r.json())
      .then((d: { revisions?: RevisionRecord[] }) => setRevisions(d.revisions || []))
      .catch(() => setRevisions([]));
  }, [selectedId, subTab]);

  function openEditor(
    page: CmsPage,
    tab: "builder" | "seo" | "schema" | "revisions" = "builder",
  ) {
    setSelectedId(page.id);
    setDraft(JSON.parse(JSON.stringify(page)) as CmsPage);
    setSubTab(tab);
    setSlugCheck({});
  }

  async function verifySlugUnique(rawSlug: string, excludeId?: string) {
    setSlugCheck({ checking: true });
    try {
      const url = `/api/pages?checkSlug=${encodeURIComponent(rawSlug)}${
        excludeId ? `&excludeId=${encodeURIComponent(excludeId)}` : ""
      }`;
      const res = await fetch(url);
      const data = (await res.json()) as {
        available?: boolean;
        reason?: string;
      };
      setSlugCheck({
        checking: false,
        available: data.available,
        reason: data.reason,
      });
    } catch {
      setSlugCheck({});
    }
  }

  async function handleCreatePage() {
    if (!newTitle.trim() || !newSlug.trim()) {
      onNotify("Page title and URL slug are required.", true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: newSlug.trim(),
          parentId: newParentId || null,
          status: newStatus,
          content: {
            h1: newTitle.trim(),
            subtitle: "",
            renderMode: "builder",
            sections: [createSectionFromTemplate("banner")],
          },
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        page?: CmsPage;
        error?: string;
      };
      if (!res.ok || !data.page) {
        onNotify(data.error || "Could not create page.", true);
        return;
      }
      const nextPages = [...pages, data.page];
      onPagesChanged(nextPages);
      setShowCreate(false);
      setNewTitle("");
      setNewSlug("");
      setNewParentId("");
      onNotify(`Created page "${data.page.title}" (${data.page.slug}).`);
      openEditor(data.page, "builder");
    } finally {
      setSaving(false);
    }
  }

  async function executeSave(
    pageToSave: CmsPage,
    autoRedirect?: {
      enabled: boolean;
      statusCode: RedirectStatusCode;
      targetUrl?: string;
    },
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${pageToSave.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pageToSave,
          autoRedirect,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        page?: CmsPage;
        createdRedirect?: { sourcePath: string; targetUrl: string } | null;
        error?: string;
      };
      if (!res.ok || !data.page) {
        onNotify(data.error || "Failed to save page.", true);
        return;
      }
      onPagesChanged(pages.map((p) => (p.id === data.page!.id ? data.page! : p)));
      setDraft(JSON.parse(JSON.stringify(data.page)) as CmsPage);
      onNotify(
        data.createdRedirect
          ? `Saved "${data.page.title}" and created redirect ${data.createdRedirect.sourcePath} → ${data.createdRedirect.targetUrl}.`
          : `Saved "${data.page.title}" cleanly.`,
      );
    } finally {
      setSaving(false);
    }
  }

  function handleSaveClicked() {
    if (!draft || !savedPage) return;
    const slugChanged = draft.slug !== savedPage.slug;
    const unpublishingLive =
      savedPage.status === "published" && draft.status === "unpublished";

    if (savedPage.status === "published" && slugChanged) {
      setPromptState({
        open: true,
        mode: "slug_change",
        page: savedPage,
        newSlug: draft.slug,
      });
      return;
    }
    if (unpublishingLive) {
      setPromptState({
        open: true,
        mode: "unpublish",
        page: savedPage,
      });
      return;
    }
    void executeSave(draft);
  }

  async function handleDuplicate(page: CmsPage) {
    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${page.id}/duplicate`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        page?: CmsPage;
        error?: string;
      };
      if (!res.ok || !data.page) {
        onNotify(data.error || "Failed to duplicate page.", true);
        return;
      }
      onPagesChanged([...pages, data.page]);
      onNotify(`Duplicated as draft: ${data.page.slug}`);
    } finally {
      setSaving(false);
    }
  }

  async function executeDelete(
    page: CmsPage,
    redirectOpts?: {
      createRedirect: boolean;
      statusCode: RedirectStatusCode;
      targetUrl: string;
    },
  ) {
    setSaving(true);
    try {
      const qs =
        redirectOpts?.createRedirect && redirectOpts.targetUrl
          ? `?redirectTo=${encodeURIComponent(redirectOpts.targetUrl)}&redirectCode=${redirectOpts.statusCode}`
          : "";
      const res = await fetch(`/api/pages/${page.id}${qs}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Could not delete page.", true);
        return;
      }
      onPagesChanged(pages.filter((p) => p.id !== page.id));
      if (selectedId === page.id) {
        setSelectedId(null);
        setDraft(null);
      }
      onNotify(`Deleted page "${page.title}".`);
    } finally {
      setSaving(false);
    }
  }

  async function handleRestoreRevision(revId: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/revisions/${revId}/restore`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        restored?: CmsPage;
        error?: string;
      };
      if (!res.ok || !data.restored) {
        onNotify(data.error || "Failed to restore revision.", true);
        return;
      }
      onPagesChanged(
        pages.map((p) => (p.id === data.restored!.id ? data.restored! : p)),
      );
      setDraft(JSON.parse(JSON.stringify(data.restored)) as CmsPage);
      onNotify("Revision restored cleanly (a pre-restore snapshot was saved).");
    } finally {
      setSaving(false);
    }
  }

  // Build image audit rows for active draft
  const imageAuditRows: PageImageAuditRow[] = useMemo(() => {
    if (!draft) return [];
    const rows: PageImageAuditRow[] = [];
    if (draft.content.heroImage) {
      rows.push({
        key: "hero-img",
        label: "Hero / Feature Image",
        url: draft.content.heroImage,
        alt: draft.content.heroImageAlt || "",
        onChangeAlt: (alt) =>
          setDraft((prev) =>
            prev
              ? { ...prev, content: { ...prev.content, heroImageAlt: alt } }
              : prev,
          ),
      });
    }
    (draft.content.sections || []).forEach((sec, sIdx) => {
      if ((sec.type === "banner" || sec.type === "text_image") && sec.imageUrl) {
        rows.push({
          key: `sec-${sec.id}`,
          label: `Section ${sIdx + 1} (${sec.type})`,
          url: sec.imageUrl,
          alt: sec.imageAlt || "",
          onChangeAlt: (alt) =>
            setDraft((prev) => {
              if (!prev) return prev;
              const nextSecs = prev.content.sections.map((s) =>
                s.id === sec.id ? { ...s, imageAlt: alt } : s,
              );
              return { ...prev, content: { ...prev.content, sections: nextSecs } };
            }),
        });
      }
    });
    return rows;
  }, [draft]);

  // Editor View
  if (draft && savedPage) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface border border-light-outline-variant p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setDraft(null);
              }}
              className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">
                arrow_back
              </span>
              <span>All Pages</span>
            </button>
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {draft.title}
              </h3>
              <span className="font-mono text-label-sm text-light-primary">
                {draft.slug}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`${draft.slug}${draft.status !== "published" ? "?preview=1" : ""}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary"
            >
              <span className="material-symbols-outlined text-[16px]">
                open_in_new
              </span>
              <span>{draft.status === "published" ? "View Live" : "Preview Draft"}</span>
            </a>

            {canWriteContent && (
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as PageStatus })
                }
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-md"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            )}
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-2">
          {(
            [
              ["builder", "Content & Page Builder", "view_quilt"],
              ["seo", "On-Page SEO & Meta", "search"],
              ["schema", `Schema JSON-LD (${draft.schemas.length})`, "data_object"],
              ["revisions", "Revisions", "history"],
            ] as const
          ).map(([id, label, icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-label text-label-md transition-colors ${
                subTab === id
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {icon}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Content & Page Builder */}
        {subTab === "builder" && (
          <div className="flex flex-col gap-5">
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Page Title (Admin &amp; Hierarchy)
                </label>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-md disabled:bg-light-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Parent Page (Hierarchy)
                </label>
                <select
                  disabled={!canWriteContent || draft.slug === "/"}
                  value={draft.parentId || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, parentId: e.target.value || null })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
                >
                  <option value="">None (Top-level page)</option>
                  {pages
                    .filter((p) => p.id !== draft.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.slug})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Primary H1 Heading
                </label>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={draft.content.h1}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, h1: e.target.value },
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-md disabled:bg-light-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Hero Eyebrow Pill
                </label>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={draft.content.heroEyebrow || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, heroEyebrow: e.target.value },
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block font-label text-label-sm mb-1">
                  Hero Subtitle / Intro Copy
                </label>
                <textarea
                  rows={2}
                  disabled={!canWriteContent}
                  value={draft.content.subtitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Feature Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={!canWriteContent}
                    value={draft.content.heroImage || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        content: { ...draft.content, heroImage: e.target.value },
                      })
                    }
                    className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                  />
                  {canWriteContent && (
                    <button
                      type="button"
                      onClick={() => setHeroMediaOpen(true)}
                      className="rounded border border-light-primary text-light-primary px-3 py-2 font-label text-label-sm"
                    >
                      Media
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Feature Image ALT Text
                </label>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={draft.content.heroImageAlt || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, heroImageAlt: e.target.value },
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                />
              </div>
              {draft.pageType !== "custom" && (
                <div className="lg:col-span-2">
                  <label className="block font-label text-label-sm mb-1">
                    Rendering Mode (Existing Flagship Page)
                  </label>
                  <select
                    disabled={!canWriteContent}
                    value={draft.content.renderMode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        content: {
                          ...draft.content,
                          renderMode:
                            e.target.value === "builder" ? "builder" : "flagship",
                        },
                      })
                    }
                    className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  >
                    <option value="flagship">
                      Enhanced Flagship Layout + Append Page Builder Sections
                    </option>
                    <option value="builder">
                      Full Page Builder Mode (Render Only Sections Below)
                    </option>
                  </select>
                </div>
              )}
            </div>

            <PageBuilderEditor
              sections={draft.content.sections || []}
              onChange={(sections) =>
                setDraft({
                  ...draft,
                  content: { ...draft.content, sections },
                })
              }
              globalTestimonials={globalTestimonials}
              globalFaqs={globalFaqs}
              readOnly={!canWriteContent}
            />
          </div>
        )}

        {/* Tab 2: On-Page SEO */}
        {subTab === "seo" && (
          <SeoEditorPanel
            slug={draft.slug}
            slugDisabled={draft.slug === "/" || (!canWriteSeo && !canWriteContent)}
            onSlugChange={(nextSlug) => {
              setDraft({ ...draft, slug: nextSlug });
              void verifySlugUnique(nextSlug, draft.id);
            }}
            slugStatus={slugCheck}
            siteUrl={siteGlobal.siteUrl}
            seo={draft.seo}
            onChangeSeo={(seo) => setDraft({ ...draft, seo })}
            canEditAdvancedSeo={canWriteSeo}
            canEditCustomCode={canEditCustomCode}
            customHead={draft.customHead}
            customFooter={draft.customFooter}
            onChangeCustomHead={(customHead) => setDraft({ ...draft, customHead })}
            onChangeCustomFooter={(customFooter) =>
              setDraft({ ...draft, customFooter })
            }
            sitemapInclude={draft.sitemapInclude}
            sitemapPriority={draft.sitemapPriority}
            sitemapChangefreq={draft.sitemapChangefreq}
            onChangeSitemap={(patch) =>
              setDraft({
                ...draft,
                sitemapInclude: patch.sitemapInclude ?? draft.sitemapInclude,
                sitemapPriority: patch.sitemapPriority ?? draft.sitemapPriority,
                sitemapChangefreq:
                  (patch.sitemapChangefreq as CmsPage["sitemapChangefreq"]) ??
                  draft.sitemapChangefreq,
              })
            }
            imageAuditRows={imageAuditRows}
          />
        )}

        {/* Tab 3: Schema JSON-LD */}
        {subTab === "schema" && (
          <JsonLdEditor
            entities={draft.schemas || []}
            onChange={(schemas) => setDraft({ ...draft, schemas })}
            readOnly={!canWriteSchema}
            context={{
              siteUrl: siteGlobal.siteUrl,
              pageTitle: draft.seo.metaTitle || draft.title,
              pageDescription: draft.seo.metaDescription,
              pagePath: draft.slug,
              imageUrl: draft.seo.ogImage || draft.content.heroImage,
            }}
          />
        )}

        {/* Tab 4: Revisions */}
        {subTab === "revisions" && (
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
            <h4 className="font-title text-title-md text-light-on-surface">
              Page Revision History ({revisions.length})
            </h4>
            {revisions.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No revisions recorded yet for this page.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md">
                {revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-label text-label-md text-light-on-surface">
                        v{rev.versionNumber} · {rev.changeSummary}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant">
                        By {rev.createdBy} ({rev.createdByRole}) ·{" "}
                        {new Date(rev.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleRestoreRevision(rev.id)}
                      className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-3 py-1.5 font-label text-label-sm"
                    >
                      Restore v{rev.versionNumber}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Sticky Save Bar */}
        <div className="fixed bottom-4 left-4 right-4 lg:left-72 z-30 rounded-lg bg-light-on-surface text-light-on-primary px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-ambient">
          <div className="font-label text-label-md">
            Editing <span className="font-mono">{draft.slug}</span> ({draft.status})
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setDraft(JSON.parse(JSON.stringify(savedPage)) as CmsPage)
              }
              className="rounded border border-white/30 px-4 py-2 font-label text-label-md hover:bg-white/10"
            >
              Discard Changes
            </button>
            <button
              type="button"
              disabled={saving || slugCheck.available === false}
              onClick={handleSaveClicked}
              className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save & Publish Changes"}
            </button>
          </div>
        </div>

        <MediaPickerModal
          open={heroMediaOpen}
          onClose={() => setHeroMediaOpen(false)}
          onSelect={(asset) =>
            setDraft({
              ...draft,
              content: {
                ...draft.content,
                heroImage: asset.url,
                heroImageAlt: asset.altText || draft.content.heroImageAlt,
              },
            })
          }
        />

        {promptState && (
          <RedirectPromptModal
            open={promptState.open}
            mode={promptState.mode}
            oldPath={promptState.page.slug}
            newPath={promptState.newSlug}
            entityTitle={promptState.page.title}
            onCancel={() => setPromptState(null)}
            onConfirm={(opts) => {
              const mode = promptState.mode;
              const targetPage = promptState.page;
              setPromptState(null);
              if (mode === "delete") {
                void executeDelete(targetPage, opts);
              } else if (draft) {
                void executeSave(draft, {
                  enabled: opts.createRedirect,
                  statusCode: opts.statusCode,
                  targetUrl: opts.targetUrl,
                });
              }
            }}
          />
        )}
      </div>
    );
  }

  // Pages List View
  const filteredPages = pages.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Page Management
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage all existing flagship routes and create unlimited new dynamic pages &amp; subpages.
          </p>
        </div>
        {canWriteContent && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2.5 min-h-11 font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Create New Page</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages by title or URL slug..."
          className="flex-1 min-w-[220px] rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
        >
          <option value="all">All Statuses ({pages.length})</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      {/* Pages Table */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              <th className="px-4 py-3">Page &amp; URL</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">SEO &amp; Schema</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filteredPages.map((page) => {
              const parent = page.parentId
                ? pages.find((p) => p.id === page.parentId)
                : null;
              const isNoIndex = page.seo?.robots?.index === false;
              return (
                <tr key={page.id} className="hover:bg-light-surface-container-low/50">
                  <td className="px-4 py-3.5">
                    <div className="font-title text-title-md text-light-on-surface">
                      {parent && (
                        <span className="text-light-on-surface-variant mr-1">
                          ↳
                        </span>
                      )}
                      {page.title}
                    </div>
                    <div className="font-mono text-label-sm text-light-primary">
                      {page.slug}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm uppercase">
                      {page.pageType}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm capitalize ${
                        page.status === "published"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : page.status === "draft"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {page.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-label-sm text-light-on-surface-variant">
                    <div>
                      {isNoIndex ? "NOINDEX" : "INDEX"} · {page.schemas.filter((s) => s.enabled).length} schema(s)
                    </div>
                    <div>{page.content.sections.length} builder section(s)</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(page, "builder")}
                        className="rounded bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm hover:bg-light-primary-hover"
                      >
                        Builder
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(page, "seo")}
                        className="rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm hover:border-light-primary"
                      >
                        SEO
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(page, "schema")}
                        className="rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm hover:border-light-primary"
                      >
                        Schema
                      </button>
                      {canWriteContent && (
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(page)}
                          title="Duplicate page"
                          className="rounded border border-light-outline-variant p-1.5 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            content_copy
                          </span>
                        </button>
                      )}
                      {canDelete && page.isDeletable && (
                        <button
                          type="button"
                          onClick={() =>
                            setPromptState({
                              open: true,
                              mode: "delete",
                              page,
                            })
                          }
                          title="Delete page"
                          className="rounded border border-light-outline-variant p-1.5 text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            delete
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create New Page Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Create New Page or Subpage
            </h3>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Page Title
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewTitle(val);
                  const parent = pages.find((p) => p.id === newParentId);
                  const slugSeg = val
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "");
                  const prefix =
                    parent && parent.slug !== "/" ? parent.slug : "";
                  const candidate = `${prefix}/${slugSeg}`;
                  setNewSlug(candidate);
                  if (slugSeg) void verifySlugUnique(candidate);
                }}
                placeholder="e.g. Managed Offices in Cyber City"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Parent Page (Optional)
              </label>
              <select
                value={newParentId}
                onChange={(e) => {
                  const pid = e.target.value;
                  setNewParentId(pid);
                  const parent = pages.find((p) => p.id === pid);
                  const leaf = newSlug.split("/").filter(Boolean).pop() || "";
                  const prefix =
                    parent && parent.slug !== "/" ? parent.slug : "";
                  if (leaf) {
                    const candidate = `${prefix}/${leaf}`;
                    setNewSlug(candidate);
                    void verifySlugUnique(candidate);
                  }
                }}
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="">None (Top-Level Page)</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.slug})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                URL Slug / Path
              </label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => {
                  setNewSlug(e.target.value);
                  void verifySlugUnique(e.target.value);
                }}
                placeholder="/coworking/cyber-city"
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
              {slugCheck.available === false && (
                <p className="mt-1 font-body text-body-sm text-light-error">
                  {slugCheck.reason}
                </p>
              )}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Initial Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as PageStatus)}
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published Immediately</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || slugCheck.available === false}
                onClick={() => void handleCreatePage()}
                className="rounded bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Page"}
              </button>
            </div>
          </div>
        </div>
      )}

      {promptState && (
        <RedirectPromptModal
          open={promptState.open}
          mode={promptState.mode}
          oldPath={promptState.page.slug}
          entityTitle={promptState.page.title}
          onCancel={() => setPromptState(null)}
          onConfirm={(opts) => {
            const p = promptState.page;
            setPromptState(null);
            void executeDelete(p, opts);
          }}
        />
      )}
    </div>
  );
}

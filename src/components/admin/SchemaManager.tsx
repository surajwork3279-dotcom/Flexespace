"use client";

import { useState } from "react";
import {
  generateBlogAutoSchemas,
  validateSchemaEntities,
} from "@/lib/seo/schema-validator";
import type {
  BlogPost,
  CmsPage,
  PublicCmsUser,
  SiteGlobalSettings,
} from "@/lib/types";
import { JsonLdEditor } from "./JsonLdEditor";

interface SchemaManagerProps {
  user: PublicCmsUser;
  pages: CmsPage[];
  blogs: BlogPost[];
  siteGlobal: SiteGlobalSettings;
  onPagesChanged: (next: CmsPage[]) => void;
  onBlogsChanged: (next: BlogPost[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function SchemaManager({
  user,
  pages,
  blogs,
  siteGlobal,
  onPagesChanged,
  onBlogsChanged,
  onNotify,
}: SchemaManagerProps) {
  const [scope, setScope] = useState<"page" | "blog">("page");
  const [selectedPage, setSelectedPage] = useState<CmsPage | null>(
    pages[0] ? (JSON.parse(JSON.stringify(pages[0])) as CmsPage) : null,
  );
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);

  const canWriteSchema = user.permissions.includes("schema:write");

  async function handleSavePageSchema() {
    if (!selectedPage) return;
    const check = validateSchemaEntities(selectedPage.schemas);
    if (!check.valid) {
      onNotify("Fix JSON syntax / required schema errors before saving.", true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${selectedPage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemas: selectedPage.schemas,
          changeSummary: `Updated JSON-LD schema markup for "${selectedPage.title}"`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        page?: CmsPage;
        error?: string;
      };
      if (!res.ok || !data.page) {
        onNotify(data.error || "Failed to save schemas.", true);
        return;
      }
      onPagesChanged(pages.map((p) => (p.id === data.page!.id ? data.page! : p)));
      setSelectedPage(JSON.parse(JSON.stringify(data.page)) as CmsPage);
      onNotify(`Saved JSON-LD schema markup for "${data.page.title}".`);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveBlogSchema() {
    if (!selectedBlog) return;
    const check = validateSchemaEntities(selectedBlog.schemas || []);
    if (!check.valid) {
      onNotify("Fix JSON syntax errors before saving.", true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/blogs/${selectedBlog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...selectedBlog,
          changeSummary: `Updated JSON-LD schema for blog "${selectedBlog.title}"`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        blog?: BlogPost;
        error?: string;
      };
      if (!res.ok || !data.blog) {
        onNotify(data.error || "Failed to save blog schemas.", true);
        return;
      }
      onBlogsChanged(blogs.map((b) => (b.id === data.blog!.id ? data.blog! : b)));
      setSelectedBlog(JSON.parse(JSON.stringify(data.blog)) as BlogPost);
      onNotify(`Saved JSON-LD schema for "${data.blog.title}".`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Schema Markup (JSON-LD Structured Data)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage multiple validated JSON-LD entities per page or blog with live syntax validation and duplicate warnings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded border border-light-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setScope("page");
                setSelectedBlog(null);
                if (!selectedPage && pages[0]) {
                  setSelectedPage(JSON.parse(JSON.stringify(pages[0])) as CmsPage);
                }
              }}
              className={`px-3.5 py-2 font-label text-label-md ${
                scope === "page"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Pages ({pages.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setScope("blog");
                setSelectedPage(null);
                if (!selectedBlog && blogs[0]) {
                  setSelectedBlog(JSON.parse(JSON.stringify(blogs[0])) as BlogPost);
                }
              }}
              className={`px-3.5 py-2 font-label text-label-md ${
                scope === "blog"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Blogs ({blogs.length})
            </button>
          </div>
        </div>
      </div>

      {/* Selector Bar */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-wrap items-center justify-between gap-3">
        {scope === "page" ? (
          <select
            value={selectedPage?.id || ""}
            onChange={(e) => {
              const p = pages.find((x) => x.id === e.target.value);
              setSelectedPage(p ? (JSON.parse(JSON.stringify(p)) as CmsPage) : null);
            }}
            className="flex-1 min-w-[240px] rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug}) — {p.schemas.filter((s) => s.enabled).length} active
              </option>
            ))}
          </select>
        ) : (
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <select
              value={selectedBlog?.id || ""}
              onChange={(e) => {
                const b = blogs.find((x) => x.id === e.target.value);
                setSelectedBlog(b ? (JSON.parse(JSON.stringify(b)) as BlogPost) : null);
              }}
              className="flex-1 min-w-[240px] rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
            >
              {blogs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} (/blogs/{b.slug})
                </option>
              ))}
            </select>
            {selectedBlog && canWriteSchema && (
              <label className="inline-flex items-center gap-2 font-label text-label-sm">
                <input
                  type="checkbox"
                  checked={selectedBlog.autoSchemaEnabled !== false}
                  onChange={(e) =>
                    setSelectedBlog({
                      ...selectedBlog,
                      autoSchemaEnabled: e.target.checked,
                    })
                  }
                  className="rounded border-light-outline-variant text-light-primary"
                />
                <span>Auto-generate BlogPosting + BreadcrumbList</span>
              </label>
            )}
          </div>
        )}

        {canWriteSchema && (
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              scope === "page"
                ? void handleSavePageSchema()
                : void handleSaveBlogSchema()
            }
            className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Schema Markup"}
          </button>
        )}
      </div>

      {scope === "page" && selectedPage && (
        <JsonLdEditor
          entities={selectedPage.schemas || []}
          onChange={(schemas) => setSelectedPage({ ...selectedPage, schemas })}
          readOnly={!canWriteSchema}
          context={{
            siteUrl: siteGlobal.siteUrl,
            pageTitle: selectedPage.seo.metaTitle || selectedPage.title,
            pageDescription: selectedPage.seo.metaDescription,
            pagePath: selectedPage.slug,
            imageUrl: selectedPage.seo.ogImage || selectedPage.content.heroImage,
          }}
        />
      )}

      {scope === "blog" && selectedBlog && (
        <JsonLdEditor
          entities={selectedBlog.schemas || []}
          autoEntities={generateBlogAutoSchemas(selectedBlog, siteGlobal)}
          onChange={(schemas) => setSelectedBlog({ ...selectedBlog, schemas })}
          readOnly={!canWriteSchema}
          context={{
            siteUrl: siteGlobal.siteUrl,
            pageTitle: selectedBlog.seo?.metaTitle || selectedBlog.title,
            pageDescription:
              selectedBlog.seo?.metaDescription || selectedBlog.excerpt,
            pagePath: `/blogs/${selectedBlog.slug}`,
            imageUrl: selectedBlog.image,
          }}
        />
      )}
    </div>
  );
}

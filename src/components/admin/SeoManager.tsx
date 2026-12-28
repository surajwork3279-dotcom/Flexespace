"use client";

import { useState } from "react";
import type {
  BlogPost,
  CmsPage,
  PublicCmsUser,
  RedirectStatusCode,
  SiteGlobalSettings,
} from "@/lib/types";
import { RedirectPromptModal } from "./RedirectPromptModal";
import { SeoEditorPanel } from "./SeoEditorPanel";

interface SeoManagerProps {
  user: PublicCmsUser;
  pages: CmsPage[];
  blogs: BlogPost[];
  siteGlobal: SiteGlobalSettings;
  onPagesChanged: (next: CmsPage[]) => void;
  onBlogsChanged: (next: BlogPost[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function SeoManager({
  user,
  pages,
  blogs,
  siteGlobal,
  onPagesChanged,
  onBlogsChanged,
  onNotify,
}: SeoManagerProps) {
  const [targetType, setTargetType] = useState<"page" | "blog">("page");
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [redirectPrompt, setRedirectPrompt] = useState<{
    oldPath: string;
    newPath: string;
    title: string;
    kind: "page" | "blog";
  } | null>(null);

  const canWriteSeo = user.permissions.includes("seo:write");
  const canEditCustomCode =
    user.role === "admin" ||
    (user.role === "seo_manager" && siteGlobal.allowSeoManagerCustomCode);

  async function savePageSeo(
    page: CmsPage,
    autoRedirect?: { enabled: boolean; statusCode: RedirectStatusCode },
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: page.slug,
          seo: page.seo,
          customHead: page.customHead,
          customFooter: page.customFooter,
          sitemapInclude: page.sitemapInclude,
          sitemapPriority: page.sitemapPriority,
          sitemapChangefreq: page.sitemapChangefreq,
          autoRedirect,
          changeSummary: `Updated On-Page SEO for "${page.title}"`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        page?: CmsPage;
        error?: string;
      };
      if (!res.ok || !data.page) {
        onNotify(data.error || "Failed to save SEO settings.", true);
        return;
      }
      onPagesChanged(pages.map((p) => (p.id === data.page!.id ? data.page! : p)));
      setEditingPage(JSON.parse(JSON.stringify(data.page)) as CmsPage);
      onNotify(`Saved On-Page SEO for "${data.page.title}".`);
    } finally {
      setSaving(false);
    }
  }

  async function saveBlogSeo(
    blog: BlogPost,
    autoRedirect?: { enabled: boolean; statusCode: RedirectStatusCode },
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/blogs/${blog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...blog,
          autoRedirect,
          changeSummary: `Updated SEO metadata for blog "${blog.title}"`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        blog?: BlogPost;
        error?: string;
      };
      if (!res.ok || !data.blog) {
        onNotify(data.error || "Failed to save blog SEO settings.", true);
        return;
      }
      onBlogsChanged(blogs.map((b) => (b.id === data.blog!.id ? data.blog! : b)));
      setEditingBlog(JSON.parse(JSON.stringify(data.blog)) as BlogPost);
      onNotify(`Saved SEO metadata for "${data.blog.title}".`);
    } finally {
      setSaving(false);
    }
  }

  if (editingPage) {
    const original = pages.find((p) => p.id === editingPage.id);
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface border border-light-outline-variant p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingPage(null)}
              className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary"
            >
              ← Back to SEO Dashboard
            </button>
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                SEO: {editingPage.title}
              </h3>
              <span className="font-mono text-label-sm text-light-primary">
                {editingPage.slug}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (
                original &&
                original.status === "published" &&
                original.slug !== editingPage.slug
              ) {
                setRedirectPrompt({
                  oldPath: original.slug,
                  newPath: editingPage.slug,
                  title: editingPage.title,
                  kind: "page",
                });
              } else {
                void savePageSeo(editingPage);
              }
            }}
            className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save SEO Settings"}
          </button>
        </div>

        <SeoEditorPanel
          slug={editingPage.slug}
          slugDisabled={editingPage.slug === "/" || !canWriteSeo}
          onSlugChange={(slug) => setEditingPage({ ...editingPage, slug })}
          siteUrl={siteGlobal.siteUrl}
          seo={editingPage.seo}
          onChangeSeo={(seo) => setEditingPage({ ...editingPage, seo })}
          canEditAdvancedSeo={canWriteSeo}
          canEditCustomCode={canEditCustomCode}
          customHead={editingPage.customHead}
          customFooter={editingPage.customFooter}
          onChangeCustomHead={(customHead) =>
            setEditingPage({ ...editingPage, customHead })
          }
          onChangeCustomFooter={(customFooter) =>
            setEditingPage({ ...editingPage, customFooter })
          }
          sitemapInclude={editingPage.sitemapInclude}
          sitemapPriority={editingPage.sitemapPriority}
          sitemapChangefreq={editingPage.sitemapChangefreq}
          onChangeSitemap={(patch) =>
            setEditingPage({
              ...editingPage,
              sitemapInclude: patch.sitemapInclude ?? editingPage.sitemapInclude,
              sitemapPriority: patch.sitemapPriority ?? editingPage.sitemapPriority,
              sitemapChangefreq:
                (patch.sitemapChangefreq as CmsPage["sitemapChangefreq"]) ??
                editingPage.sitemapChangefreq,
            })
          }
        />

        {redirectPrompt && (
          <RedirectPromptModal
            open
            mode="slug_change"
            oldPath={redirectPrompt.oldPath}
            newPath={redirectPrompt.newPath}
            entityTitle={redirectPrompt.title}
            onCancel={() => setRedirectPrompt(null)}
            onConfirm={(opts) => {
              setRedirectPrompt(null);
              void savePageSeo(editingPage, {
                enabled: opts.createRedirect,
                statusCode: opts.statusCode,
              });
            }}
          />
        )}
      </div>
    );
  }

  if (editingBlog && editingBlog.seo) {
    const original = blogs.find((b) => b.id === editingBlog.id);
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface border border-light-outline-variant p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingBlog(null)}
              className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary"
            >
              ← Back to SEO Dashboard
            </button>
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Blog SEO: {editingBlog.title}
              </h3>
              <span className="font-mono text-label-sm text-light-primary">
                /blogs/{editingBlog.slug}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (
                original &&
                original.status === "published" &&
                original.slug !== editingBlog.slug
              ) {
                setRedirectPrompt({
                  oldPath: `/blogs/${original.slug}`,
                  newPath: `/blogs/${editingBlog.slug}`,
                  title: editingBlog.title,
                  kind: "blog",
                });
              } else {
                void saveBlogSeo(editingBlog);
              }
            }}
            className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Blog SEO"}
          </button>
        </div>

        <SeoEditorPanel
          slug={editingBlog.slug}
          slugPrefix="/blogs/"
          onSlugChange={(slug) => setEditingBlog({ ...editingBlog, slug })}
          siteUrl={siteGlobal.siteUrl}
          seo={editingBlog.seo}
          onChangeSeo={(seo) => setEditingBlog({ ...editingBlog, seo })}
          canEditAdvancedSeo={canWriteSeo}
          canEditCustomCode={canEditCustomCode}
          customHead={editingBlog.customHead || ""}
          customFooter={editingBlog.customFooter || ""}
          onChangeCustomHead={(customHead) =>
            setEditingBlog({ ...editingBlog, customHead })
          }
          onChangeCustomFooter={(customFooter) =>
            setEditingBlog({ ...editingBlog, customFooter })
          }
          sitemapInclude={editingBlog.sitemapInclude}
          sitemapPriority={editingBlog.sitemapPriority}
          sitemapChangefreq={editingBlog.sitemapChangefreq}
          onChangeSitemap={(patch) =>
            setEditingBlog({
              ...editingBlog,
              sitemapInclude: patch.sitemapInclude ?? editingBlog.sitemapInclude,
              sitemapPriority: patch.sitemapPriority ?? editingBlog.sitemapPriority,
              sitemapChangefreq:
                (patch.sitemapChangefreq as BlogPost["sitemapChangefreq"]) ??
                editingBlog.sitemapChangefreq,
            })
          }
        />

        {redirectPrompt && (
          <RedirectPromptModal
            open
            mode="slug_change"
            oldPath={redirectPrompt.oldPath}
            newPath={redirectPrompt.newPath}
            entityTitle={redirectPrompt.title}
            onCancel={() => setRedirectPrompt(null)}
            onConfirm={(opts) => {
              setRedirectPrompt(null);
              void saveBlogSeo(editingBlog, {
                enabled: opts.createRedirect,
                statusCode: opts.statusCode,
              });
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            SEO Management (On-Page &amp; Social Metadata)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage Meta Title, Meta Description, Canonical, Robots, Open Graph, Twitter/X Cards, and ALT texts per page and blog.
          </p>
        </div>
        <div className="inline-flex rounded border border-light-outline-variant overflow-hidden">
          <button
            type="button"
            onClick={() => setTargetType("page")}
            className={`px-4 py-2 font-label text-label-md ${
              targetType === "page"
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface text-light-on-surface-variant"
            }`}
          >
            Pages ({pages.length})
          </button>
          <button
            type="button"
            onClick={() => setTargetType("blog")}
            className={`px-4 py-2 font-label text-label-md ${
              targetType === "blog"
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface text-light-on-surface-variant"
            }`}
          >
            Blog Posts ({blogs.length})
          </button>
        </div>
      </div>

      <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              <th className="px-4 py-3">URL &amp; Title</th>
              <th className="px-4 py-3">Meta Title</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Robots</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {targetType === "page"
              ? pages.map((page) => (
                  <tr key={page.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-4 py-3">
                      <div className="font-title text-title-md text-light-on-surface">
                        {page.title}
                      </div>
                      <div className="font-mono text-label-sm text-light-primary">
                        {page.slug}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant max-w-xs truncate">
                      {page.seo.metaTitle || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm">
                      {page.seo.metaDescription ? (
                        <span className="text-emerald-700">
                          {page.seo.metaDescription.length} chars
                        </span>
                      ) : (
                        <span className="text-light-error">Missing</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm">
                      {page.seo.robots?.index === false ? "noindex" : "index"},{" "}
                      {page.seo.robots?.follow === false ? "nofollow" : "follow"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPage(JSON.parse(JSON.stringify(page)) as CmsPage)
                        }
                        className="rounded bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm hover:bg-light-primary-hover"
                      >
                        Edit SEO
                      </button>
                    </td>
                  </tr>
                ))
              : blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-4 py-3">
                      <div className="font-title text-title-md text-light-on-surface">
                        {blog.title}
                      </div>
                      <div className="font-mono text-label-sm text-light-primary">
                        /blogs/{blog.slug}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant max-w-xs truncate">
                      {blog.seo?.metaTitle || blog.title}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm">
                      {(blog.seo?.metaDescription || blog.excerpt || "").length} chars
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm">
                      {blog.seo?.robots?.index === false ? "noindex" : "index"},{" "}
                      {blog.seo?.robots?.follow === false ? "nofollow" : "follow"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingBlog(JSON.parse(JSON.stringify(blog)) as BlogPost)
                        }
                        className="rounded bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm hover:bg-light-primary-hover"
                      >
                        Edit SEO
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

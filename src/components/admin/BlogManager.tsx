"use client";

import { useEffect, useState } from "react";
import { createDefaultSeo } from "@/lib/db/cms-seed";
import { generateBlogAutoSchemas } from "@/lib/seo/schema-validator";
import type {
  BlogBlock,
  BlogPost,
  BlogStatus,
  BlogTaxonomyItem,
  PublicCmsUser,
  RedirectStatusCode,
  SiteGlobalSettings,
} from "@/lib/types";
import { JsonLdEditor } from "./JsonLdEditor";
import { MediaPickerModal } from "./MediaPickerModal";
import { RedirectPromptModal } from "./RedirectPromptModal";
import { SeoEditorPanel } from "./SeoEditorPanel";

interface BlogManagerProps {
  user: PublicCmsUser;
  blogs: BlogPost[];
  siteGlobal: SiteGlobalSettings;
  onBlogsChanged: (next: BlogPost[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

function createEmptyBlog(): BlogPost {
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);
  const slug = `new-article-${Date.now().toString(36)}`;
  return {
    id: `blog-${Date.now()}`,
    slug,
    title: "Untitled Article",
    category: "Managed Offices",
    categories: ["Managed Offices"],
    tags: ["Gurugram"],
    status: "draft",
    date: isoDate,
    publishedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    scheduledAt: null,
    readTime: "4 MIN READ",
    author: "Flexespaces Advisory Team",
    authorRole: "Workplace Strategy Desk",
    excerpt: "",
    image: "/images/hero-coworking.jpg",
    imageAlt: "",
    imageCaption: "",
    blocks: [
      {
        id: `blk-${Date.now()}`,
        type: "paragraph",
        text: "Start writing your article body here...",
      },
    ],
    faqs: [],
    faqEyebrow: "CLARITY & GOVERNANCE",
    faqHeading: "Frequently Asked Questions",
    seo: createDefaultSeo({
      metaTitle: "Untitled Article — Flexespaces Blog",
      metaDescription: "",
      path: `/blogs/${slug}`,
      ogType: "article",
    }),
    schemas: [],
    autoSchemaEnabled: true,
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.7,
    sitemapChangefreq: "monthly",
  };
}

export function BlogManager({
  user,
  blogs,
  siteGlobal,
  onBlogsChanged,
  onNotify,
}: BlogManagerProps) {
  const [view, setView] = useState<"posts" | "taxonomies">("posts");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editorTab, setEditorTab] = useState<"content" | "seo" | "schema">(
    "content",
  );
  const [taxonomies, setTaxonomies] = useState<BlogTaxonomyItem[]>([]);
  const [newTaxKind, setNewTaxKind] = useState<"category" | "tag">("category");
  const [newTaxName, setNewTaxName] = useState("");
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<
    ((asset: { url: string; altText: string; caption: string }) => void) | null
  >(null);
  const [redirectPrompt, setRedirectPrompt] = useState<{
    oldPath: string;
    newPath: string;
    title: string;
  } | null>(null);

  const canWrite = user.permissions.includes("blogs:write");
  const canDelete = user.permissions.includes("blogs:delete");
  const canWriteSeo = user.permissions.includes("seo:write");
  const canWriteSchema = user.permissions.includes("schema:write");
  const canEditCustomCode =
    user.role === "admin" ||
    (user.role === "seo_manager" && siteGlobal.allowSeoManagerCustomCode);

  async function loadTaxonomies() {
    const res = await fetch("/api/blog-taxonomies");
    if (res.ok) {
      const d = (await res.json()) as { items?: BlogTaxonomyItem[] };
      setTaxonomies(d.items || []);
    }
  }

  useEffect(() => {
    void loadTaxonomies();
  }, []);

  const categories = taxonomies.filter((t) => t.kind === "category");
  const tags = taxonomies.filter((t) => t.kind === "tag");

  async function executeSave(
    post: BlogPost,
    autoRedirect?: { enabled: boolean; statusCode: RedirectStatusCode },
  ) {
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew ? "/api/blogs" : `/api/blogs/${post.id}`;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...post,
          autoRedirect,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        blog?: BlogPost;
        error?: string;
      };
      if (!res.ok || !data.blog) {
        onNotify(data.error || "Failed to save blog post.", true);
        return;
      }
      if (isNew) {
        onBlogsChanged([data.blog, ...blogs]);
        setIsNew(false);
      } else {
        onBlogsChanged(
          blogs.map((b) => (b.id === data.blog!.id ? data.blog! : b)),
        );
      }
      setEditing(JSON.parse(JSON.stringify(data.blog)) as BlogPost);
      onNotify(`Saved blog post "${data.blog.title}" (${data.blog.status}).`);
    } finally {
      setSaving(false);
    }
  }

  function handleSaveClick() {
    if (!editing) return;
    if (editing.status === "scheduled" && !editing.scheduledAt) {
      onNotify("Select a future schedule date & time for scheduled posts.", true);
      return;
    }
    const prev = blogs.find((b) => b.id === editing.id);
    if (!isNew && prev && prev.status === "published" && prev.slug !== editing.slug) {
      setRedirectPrompt({
        oldPath: `/blogs/${prev.slug}`,
        newPath: `/blogs/${editing.slug}`,
        title: editing.title,
      });
      return;
    }
    void executeSave(editing);
  }

  async function handleDeleteBlog(post: BlogPost) {
    if (!window.confirm(`Delete blog post "${post.title}"? This cannot be undone.`)) {
      return;
    }
    const res = await fetch(`/api/blogs/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      onBlogsChanged(blogs.filter((b) => b.id !== post.id));
      if (editing?.id === post.id) setEditing(null);
      onNotify(`Deleted blog post "${post.title}".`);
    } else {
      onNotify("Could not delete blog post.", true);
    }
  }

  async function handleAddTaxonomy() {
    if (!newTaxName.trim()) return;
    const res = await fetch("/api/blog-taxonomies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: newTaxKind, name: newTaxName.trim() }),
    });
    const d = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      onNotify(d.error || "Failed to add taxonomy.", true);
      return;
    }
    setNewTaxName("");
    await loadTaxonomies();
    onNotify(`Added ${newTaxKind} "${newTaxName.trim()}".`);
  }

  async function handleDeleteTaxonomy(id: string) {
    const res = await fetch(`/api/blog-taxonomies/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadTaxonomies();
      onNotify("Taxonomy item removed.");
    }
  }

  // Blog Editor View
  if (editing) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface border border-light-outline-variant p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setIsNew(false);
              }}
              className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary"
            >
              ← All Posts
            </button>
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {isNew ? "New Blog Post" : editing.title}
              </h3>
              <span className="font-mono text-label-sm text-light-primary">
                /blogs/{editing.slug}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isNew && (
              <a
                href={`/blogs/${editing.slug}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md hover:border-light-primary"
              >
                <span className="material-symbols-outlined text-[16px]">
                  visibility
                </span>
                <span>Preview Post</span>
              </a>
            )}
            <select
              disabled={!canWrite}
              value={editing.status}
              onChange={(e) => {
                const nextStatus = e.target.value as BlogStatus;
                setEditing({
                  ...editing,
                  status: nextStatus,
                  scheduledAt:
                    nextStatus === "scheduled"
                      ? editing.scheduledAt ||
                        new Date(Date.now() + 3600 * 1000).toISOString()
                      : null,
                });
              }}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-md"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
              <option value="unpublished">Unpublished</option>
            </select>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-2">
          {(
            [
              ["content", "Content, Dates & Taxonomy", "edit_note"],
              ["seo", "Blog SEO & Social Cards", "search"],
              ["schema", "Article / BlogPosting Schema", "data_object"],
            ] as const
          ).map(([id, label, icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setEditorTab(id)}
              className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-label text-label-md ${
                editorTab === id
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {editorTab === "content" && (
          <div className="flex flex-col gap-5">
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="lg:col-span-2">
                <label className="block font-label text-label-sm mb-1">
                  Blog Title
                </label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditing({
                      ...editing,
                      title,
                      slug: isNew
                        ? title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "")
                        : editing.slug,
                    });
                  }}
                  className="w-full rounded border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md"
                />
              </div>

              <div>
                <label className="block font-label text-label-sm mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={editing.slug}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: e.target.value })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
              </div>

              <div>
                <label className="block font-label text-label-sm mb-1">
                  Author Name &amp; Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editing.author}
                    onChange={(e) =>
                      setEditing({ ...editing, author: e.target.value })
                    }
                    placeholder="Author Name"
                    className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  />
                  <input
                    type="text"
                    value={editing.authorRole}
                    onChange={(e) =>
                      setEditing({ ...editing, authorRole: e.target.value })
                    }
                    placeholder="Author Role"
                    className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label text-label-sm mb-1">
                  Publish Date
                </label>
                <input
                  type="date"
                  value={(editing.date || "").slice(0, 10)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      date: e.target.value,
                      publishedAt: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : editing.publishedAt,
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
              </div>

              <div>
                <label className="block font-label text-label-sm mb-1">
                  Update Date (dateModified in Schema)
                </label>
                <input
                  type="date"
                  value={(editing.updatedAt || editing.date || "").slice(0, 10)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      updatedAt: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : new Date().toISOString(),
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
              </div>

              {editing.status === "scheduled" && (
                <div className="lg:col-span-2 rounded-md bg-light-primary-container/50 border border-light-primary/30 p-3.5">
                  <label className="block font-label text-label-md text-light-on-primary-container mb-1">
                    Scheduled Publish Date &amp; Time (Auto-Publishes Live)
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      editing.scheduledAt
                        ? new Date(
                            new Date(editing.scheduledAt).getTime() -
                              new Date().getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        scheduledAt: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-sm"
                  />
                </div>
              )}

              <div>
                <label className="block font-label text-label-sm mb-1">
                  Primary Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value,
                      categories: [e.target.value],
                    })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {!categories.some((c) => c.name === editing.category) && (
                    <option value={editing.category}>{editing.category}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-label text-label-sm mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={(editing.tags || []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder={tags.map((t) => t.name).join(", ")}
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block font-label text-label-sm mb-1">
                  Short Excerpt / Summary
                </label>
                <textarea
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) =>
                    setEditing({ ...editing, excerpt: e.target.value })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                />
              </div>

              {/* Featured Image + ALT Text */}
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-2 border-t border-light-outline-variant">
                <div className="md:col-span-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editing.image || "/images/hero-coworking.jpg"}
                    alt={editing.imageAlt || editing.title}
                    className="w-full h-28 object-cover rounded border border-light-outline-variant"
                  />
                </div>
                <div className="md:col-span-9 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editing.image}
                      onChange={(e) =>
                        setEditing({ ...editing, image: e.target.value })
                      }
                      placeholder="Featured image URL"
                      className="flex-1 rounded border border-light-outline-variant px-3 py-1.5 font-mono text-body-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) =>
                          setEditing({
                            ...editing,
                            image: asset.url,
                            imageAlt: asset.altText || editing.imageAlt,
                            imageCaption: asset.caption || editing.imageCaption,
                          }),
                        )
                      }
                      className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                    >
                      Media Library / Upload
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editing.imageAlt}
                      onChange={(e) =>
                        setEditing({ ...editing, imageAlt: e.target.value })
                      }
                      placeholder="Featured Image ALT Text (SEO required)"
                      className="rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      value={editing.imageCaption || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, imageCaption: e.target.value })
                      }
                      placeholder="Optional caption"
                      className="rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Blog Body Blocks */}
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-title text-title-md text-light-on-surface">
                  Blog Body Content ({editing.blocks.length} blocks)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["+ H2", { id: "", type: "heading", level: 2, text: "Section Heading" }],
                      ["+ H3", { id: "", type: "heading", level: 3, text: "Subheading" }],
                      ["+ Paragraph", { id: "", type: "paragraph", text: "" }],
                      ["+ Bullet List", { id: "", type: "list", ordered: false, items: ["Point 1"] }],
                      ["+ Quote", { id: "", type: "quote", text: "" }],
                      ["+ Inline Image", { id: "", type: "image", url: "/images/hero-coworking.jpg", alt: "", caption: "" }],
                    ] as Array<[string, BlogBlock]>
                  ).map(([label, tpl]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          blocks: [
                            ...editing.blocks,
                            {
                              ...tpl,
                              id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                            } as BlogBlock,
                          ],
                        })
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary px-2.5 py-1 font-label text-label-sm"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {editing.blocks.map((blk, idx) => (
                  <div
                    key={blk.id}
                    className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-label-sm uppercase text-light-primary">
                        {blk.type === "heading" ? `H${blk.level}` : blk.type}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            blocks: editing.blocks.filter((x) => x.id !== blk.id),
                          })
                        }
                        className="font-label text-label-sm text-light-error"
                      >
                        Remove
                      </button>
                    </div>
                    {blk.type === "heading" && (
                      <input
                        type="text"
                        value={blk.text}
                        onChange={(e) => {
                          const next = [...editing.blocks];
                          next[idx] = { ...blk, text: e.target.value };
                          setEditing({ ...editing, blocks: next });
                        }}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md"
                      />
                    )}
                    {(blk.type === "paragraph" || blk.type === "quote") && (
                      <textarea
                        rows={3}
                        value={blk.text}
                        onChange={(e) => {
                          const next = [...editing.blocks];
                          next[idx] = { ...blk, text: e.target.value };
                          setEditing({ ...editing, blocks: next });
                        }}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                      />
                    )}
                    {blk.type === "list" && (
                      <textarea
                        rows={3}
                        value={blk.items.join("\n")}
                        onChange={(e) => {
                          const next = [...editing.blocks];
                          next[idx] = {
                            ...blk,
                            items: e.target.value.split("\n"),
                          };
                          setEditing({ ...editing, blocks: next });
                        }}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                      />
                    )}
                    {blk.type === "image" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="sm:col-span-2 flex gap-2">
                          <input
                            type="text"
                            value={blk.url}
                            onChange={(e) => {
                              const next = [...editing.blocks];
                              next[idx] = { ...blk, url: e.target.value };
                              setEditing({ ...editing, blocks: next });
                            }}
                            className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) => {
                                const next = [...editing.blocks];
                                next[idx] = {
                                  ...blk,
                                  url: asset.url,
                                  alt: asset.altText || blk.alt,
                                  caption: asset.caption || blk.caption,
                                };
                                setEditing({ ...editing, blocks: next });
                              })
                            }
                            className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                          >
                            Media
                          </button>
                        </div>
                        <input
                          type="text"
                          value={blk.alt}
                          onChange={(e) => {
                            const next = [...editing.blocks];
                            next[idx] = { ...blk, alt: e.target.value };
                            setEditing({ ...editing, blocks: next });
                          }}
                          placeholder="Image ALT Text"
                          className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <input
                          type="text"
                          value={blk.caption || ""}
                          onChange={(e) => {
                            const next = [...editing.blocks];
                            next[idx] = { ...blk, caption: e.target.value };
                            setEditing({ ...editing, blocks: next });
                          }}
                          placeholder="Caption"
                          className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Per-Blog FAQ Accordion Editor */}
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-title text-title-md text-light-on-surface">
                    Blog FAQ Accordion ({(editing.faqs || []).length} custom item
                    {(editing.faqs || []).length === 1 ? "" : "s"})
                  </h4>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Every blog renders an expandable FAQ accordion below the article and emits <code>FAQPage</code> JSON-LD. Add blog-specific FAQs here (or leave empty to automatically inherit Global FAQs).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      faqs: [
                        ...(editing.faqs || []),
                        {
                          id: `bfaq-${Date.now()}`,
                          question: `Q${(editing.faqs || []).length + 1}: New Frequently Asked Question?`,
                          answer: "Write a clear, helpful answer...",
                        },
                      ],
                    })
                  }
                  className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-3 py-1.5 font-label text-label-sm shrink-0"
                >
                  + Add FAQ Item
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-label text-label-sm mb-1">
                    FAQ Section Eyebrow
                  </label>
                  <input
                    type="text"
                    value={editing.faqEyebrow || "CLARITY & GOVERNANCE"}
                    onChange={(e) =>
                      setEditing({ ...editing, faqEyebrow: e.target.value })
                    }
                    className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm mb-1">
                    FAQ Section Heading
                  </label>
                  <input
                    type="text"
                    value={editing.faqHeading || "Frequently Asked Questions"}
                    onChange={(e) =>
                      setEditing({ ...editing, faqHeading: e.target.value })
                    }
                    className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                  />
                </div>
              </div>

              {(editing.faqs || []).length === 0 ? (
                <div className="rounded-md bg-light-surface-container-low border border-dashed border-light-outline-variant p-4 font-body text-body-sm text-light-on-surface-variant">
                  No custom FAQs added for this post yet — it will automatically display the Global FAQs accordion on the live blog page. Click <strong>+ Add FAQ Item</strong> to customize FAQs specifically for this article.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {(editing.faqs || []).map((faq, fIdx) => (
                    <div
                      key={faq.id}
                      className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2"
                    >
                      <div className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...(editing.faqs || [])];
                            next[fIdx] = { ...faq, question: e.target.value };
                            setEditing({ ...editing, faqs: next });
                          }}
                          placeholder="Question"
                          className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <button
                          type="button"
                          disabled={fIdx === 0}
                          onClick={() => {
                            const next = [...(editing.faqs || [])];
                            const [m] = next.splice(fIdx, 1);
                            next.splice(fIdx - 1, 0, m);
                            setEditing({ ...editing, faqs: next });
                          }}
                          title="Move up"
                          className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface disabled:opacity-30"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={fIdx === (editing.faqs || []).length - 1}
                          onClick={() => {
                            const next = [...(editing.faqs || [])];
                            const [m] = next.splice(fIdx, 1);
                            next.splice(fIdx + 1, 0, m);
                            setEditing({ ...editing, faqs: next });
                          }}
                          title="Move down"
                          className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface disabled:opacity-30"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              faqs: (editing.faqs || []).filter(
                                (x) => x.id !== faq.id,
                              ),
                            })
                          }
                          className="px-2 py-1 font-label text-label-sm text-light-error"
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...(editing.faqs || [])];
                          next[fIdx] = { ...faq, answer: e.target.value };
                          setEditing({ ...editing, faqs: next });
                        }}
                        placeholder="Answer"
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {editorTab === "seo" && editing.seo && (
          <SeoEditorPanel
            slug={editing.slug}
            slugPrefix="/blogs/"
            onSlugChange={(slug) => setEditing({ ...editing, slug })}
            siteUrl={siteGlobal.siteUrl}
            seo={editing.seo}
            onChangeSeo={(seo) => setEditing({ ...editing, seo })}
            canEditAdvancedSeo={canWriteSeo}
            canEditCustomCode={canEditCustomCode}
            customHead={editing.customHead || ""}
            customFooter={editing.customFooter || ""}
            onChangeCustomHead={(customHead) =>
              setEditing({ ...editing, customHead })
            }
            onChangeCustomFooter={(customFooter) =>
              setEditing({ ...editing, customFooter })
            }
            sitemapInclude={editing.sitemapInclude}
            sitemapPriority={editing.sitemapPriority}
            sitemapChangefreq={editing.sitemapChangefreq}
            onChangeSitemap={(patch) =>
              setEditing({
                ...editing,
                sitemapInclude: patch.sitemapInclude ?? editing.sitemapInclude,
                sitemapPriority: patch.sitemapPriority ?? editing.sitemapPriority,
                sitemapChangefreq:
                  (patch.sitemapChangefreq as BlogPost["sitemapChangefreq"]) ??
                  editing.sitemapChangefreq,
              })
            }
          />
        )}

        {editorTab === "schema" && (
          <div className="flex flex-col gap-4">
            <label className="inline-flex items-center gap-2 rounded-lg bg-light-surface border border-light-outline-variant p-4 font-label text-label-md">
              <input
                type="checkbox"
                disabled={!canWriteSchema}
                checked={editing.autoSchemaEnabled !== false}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    autoSchemaEnabled: e.target.checked,
                  })
                }
              />
              <span>
                Automatically generate accurate Article/BlogPosting + BreadcrumbList JSON-LD from blog metadata
              </span>
            </label>
            <JsonLdEditor
              entities={editing.schemas || []}
              autoEntities={generateBlogAutoSchemas(editing, siteGlobal)}
              onChange={(schemas) => setEditing({ ...editing, schemas })}
              readOnly={!canWriteSchema}
              context={{
                siteUrl: siteGlobal.siteUrl,
                pageTitle: editing.seo?.metaTitle || editing.title,
                pageDescription:
                  editing.seo?.metaDescription || editing.excerpt,
                pagePath: `/blogs/${editing.slug}`,
                imageUrl: editing.image,
              }}
            />
          </div>
        )}

        {/* Sticky Save Bar */}
        <div className="fixed bottom-4 left-4 right-4 lg:left-72 z-30 rounded-lg bg-light-on-surface text-light-on-primary px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-ambient">
          <span className="font-label text-label-md">
            Blog: <span className="font-mono">/blogs/{editing.slug}</span> (
            {editing.status})
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveClick}
            className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Blog Post"}
          </button>
        </div>

        <MediaPickerModal
          open={mediaTarget !== null}
          onClose={() => setMediaTarget(null)}
          onSelect={(asset) => {
            if (mediaTarget) mediaTarget(asset);
          }}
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
              void executeSave(editing, {
                enabled: opts.createRedirect,
                statusCode: opts.statusCode,
              });
            }}
          />
        )}
      </div>
    );
  }

  // Posts & Taxonomies List View
  const filteredBlogs = blogs.filter(
    (b) => statusFilter === "all" || b.status === statusFilter,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Dynamic Blog Management
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Create, preview, schedule, and manage blog posts, categories, tags, per-post SEO, and automatic BlogPosting schema.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded border border-light-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={() => setView("posts")}
              className={`px-3.5 py-2 font-label text-label-md ${
                view === "posts"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Posts ({blogs.length})
            </button>
            <button
              type="button"
              onClick={() => setView("taxonomies")}
              className={`px-3.5 py-2 font-label text-label-md ${
                view === "taxonomies"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Categories &amp; Tags
            </button>
          </div>
          {canWrite && (
            <button
              type="button"
              onClick={() => {
                setIsNew(true);
                setEditing(createEmptyBlog());
                setEditorTab("content");
              }}
              className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 font-label text-label-md"
            >
              + New Blog Post
            </button>
          )}
        </div>
      </div>

      {view === "posts" ? (
        <>
          <div className="flex gap-2">
            {["all", "published", "scheduled", "draft", "unpublished"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 font-label text-label-sm capitalize ${
                    statusFilter === st
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
                  }`}
                >
                  {st}
                </button>
              ),
            )}
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredBlogs.map((post) => (
              <div
                key={post.id}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image || "/images/hero-coworking.jpg"}
                    alt={post.imageAlt || post.title}
                    className="w-20 h-14 rounded object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-md text-light-on-surface truncate">
                        {post.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-label-sm uppercase ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : post.status === "scheduled"
                              ? "bg-light-primary-container text-light-primary"
                              : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant">
                      /blogs/{post.slug} · {post.category} · Pub:{" "}
                      {post.date}
                      {post.status === "scheduled" && post.scheduledAt
                        ? ` · Goes live: ${new Date(post.scheduledAt).toLocaleString()}`
                        : ""}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`/blogs/${post.slug}${post.status !== "published" ? "?preview=1" : ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-sm hover:border-light-primary"
                  >
                    Preview
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing(JSON.parse(JSON.stringify(post)) as BlogPost);
                      setEditorTab("content");
                    }}
                    className="rounded bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm hover:bg-light-primary-hover"
                  >
                    Edit
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteBlog(post)}
                      className="rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm text-light-error hover:border-light-error"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-5">
          {canWrite && (
            <div className="flex flex-wrap gap-2">
              <select
                value={newTaxKind}
                onChange={(e) =>
                  setNewTaxKind(e.target.value === "tag" ? "tag" : "category")
                }
                className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="category">Category</option>
                <option value="tag">Tag</option>
              </select>
              <input
                type="text"
                value={newTaxName}
                onChange={(e) => setNewTaxName(e.target.value)}
                placeholder="Enter category or tag name..."
                className="flex-1 min-w-[200px] rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
              <button
                type="button"
                onClick={() => void handleAddTaxonomy()}
                className="rounded bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md"
              >
                + Add
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-title text-title-md mb-2">
                Categories ({categories.length})
              </h4>
              <div className="flex flex-col gap-2">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="rounded border border-light-outline-variant p-2.5 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-label text-label-md">{c.name}</span>
                      <span className="ml-2 font-mono text-label-sm text-light-on-surface-variant">
                        /{c.slug}
                      </span>
                    </div>
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteTaxonomy(c.id)}
                        className="text-light-error text-label-sm font-label"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-title text-title-md mb-2">
                Tags ({tags.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1 font-label text-label-sm"
                  >
                    <span>#{t.name}</span>
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteTaxonomy(t.id)}
                        className="text-light-error"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

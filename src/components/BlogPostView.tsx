"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DEFAULT_FAQS } from "@/lib/db/cms-seed";
import { formatBlogDate } from "@/lib/date";
import type { BlogBlock, BlogPost, FaqItem } from "@/lib/types";
import { ImageDropzone } from "./ImageDropzone";
import { InlineEditable } from "./InlineEditable";
import { RichInlineText } from "./RichInlineText";
import { FaqAccordionBlock } from "./sections/FaqAccordionBlock";

interface BlogPostViewProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
  fallbackFaqs?: FaqItem[];
  editable?: boolean;
  slugTouched?: boolean;
  onSlugTouched?: () => void;
  onChange?: (next: BlogPost) => void;
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadTime(blocks: BlogBlock[]): string {
  const words = blocks
    .map((b) => {
      if (b.type === "heading" || b.type === "paragraph" || b.type === "quote") {
        return b.text;
      }
      if (b.type === "list") return b.items.join(" ");
      return b.caption || "";
    })
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} MIN READ`;
}

export function BlogPostView({
  post,
  relatedPosts = [],
  fallbackFaqs = DEFAULT_FAQS,
  editable = false,
  slugTouched = false,
  onSlugTouched,
  onChange,
}: BlogPostViewProps) {
  const effectiveFaqs =
    post.faqs && post.faqs.length > 0
      ? post.faqs
      : fallbackFaqs.length > 0
        ? fallbackFaqs
        : DEFAULT_FAQS;
  const [newTag, setNewTag] = useState("");
  const paragraphRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  function update(patch: Partial<BlogPost>) {
    if (!onChange) return;
    onChange({ ...post, ...patch });
  }

  function updateBlocks(nextBlocks: BlogBlock[]) {
    update({
      blocks: nextBlocks,
      readTime: estimateReadTime(nextBlocks),
    });
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= post.blocks.length) return;
    const next = [...post.blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateBlocks(next);
  }

  function deleteBlock(id: string) {
    updateBlocks(post.blocks.filter((b) => b.id !== id));
  }

  function addBlock(type: BlogBlock["type"], ordered = false) {
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let block: BlogBlock;
    if (type === "heading") {
      block = { id, type: "heading", level: 2, text: "New Section Heading" };
    } else if (type === "paragraph") {
      block = {
        id,
        type: "paragraph",
        text: "Write your paragraph here. Use **bold** or *italic* formatting.",
      };
    } else if (type === "list") {
      block = {
        id,
        type: "list",
        ordered,
        items: ["First key point", "Second key point"],
      };
    } else if (type === "quote") {
      block = {
        id,
        type: "quote",
        text: "Key executive insight or client pull-quote.",
      };
    } else {
      block = {
        id,
        type: "image",
        url: "",
        alt: "Inline article image",
        caption: "",
      };
    }
    updateBlocks([...post.blocks, block]);
  }

  function wrapSelection(blockId: string, marker: "**" | "*") {
    const el = paragraphRefs.current[blockId];
    const block = post.blocks.find((b) => b.id === blockId);
    if (!el || !block || block.type !== "paragraph") return;
    const start = el.selectionStart ?? block.text.length;
    const end = el.selectionEnd ?? block.text.length;
    const selected = block.text.slice(start, end) || "text";
    const nextText =
      block.text.slice(0, start) +
      `${marker}${selected}${marker}` +
      block.text.slice(end);
    updateBlocks(
      post.blocks.map((b) =>
        b.id === blockId && b.type === "paragraph"
          ? { ...b, text: nextText }
          : b,
      ),
    );
  }

  return (
    <main id="top" className="flex-1">
      {/* 1. Article Header, Cover Image & Editorial Body */}
      <article className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-8">
          {/* Top Back Link & Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5"
            >
              {editable ? (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Home
                </span>
              ) : (
                <Link
                  href="/"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Home
                </Link>
              )}
              <span
                className="font-body text-body-sm text-light-on-surface-variant"
                aria-hidden="true"
              >
                /
              </span>
              {editable ? (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Blog
                </span>
              ) : (
                <Link
                  href="/blogs"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Blog
                </Link>
              )}
              <span
                className="font-body text-body-sm text-light-on-surface-variant"
                aria-hidden="true"
              >
                /
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                {post.category || "UNCATEGORIZED"}
              </span>
            </nav>

            {!editable && (
              <Link
                href="/blogs"
                className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Back to Flexespaces Journal</span>
              </Link>
            )}
          </div>

          {/* Title & Metadata */}
          <div className="max-w-4xl flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {editable && (
                <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low p-0.5">
                  <button
                    type="button"
                    onClick={() => update({ status: "published" })}
                    className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                      post.status === "published"
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    Published
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ status: "draft" })}
                    className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                      post.status === "draft"
                        ? "bg-light-on-surface text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    Draft
                  </button>
                </div>
              )}

              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container">
                <InlineEditable
                  editable={editable}
                  value={post.category}
                  onChange={(category) =>
                    update({ category: category.toUpperCase() })
                  }
                  placeholder="CATEGORY"
                  className="font-label text-label-md uppercase"
                  ariaLabel="Blog category"
                />
              </span>

              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                {post.readTime}
              </span>

              <div className="inline-flex items-center gap-1.5 font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                <span>PUBLISHED</span>
                {editable ? (
                  <InlineEditable
                    editable
                    value={post.date}
                    onChange={(date) => update({ date })}
                    placeholder="12 Dec 2026"
                    className="font-mono text-label-sm text-light-on-surface-variant tabular-nums"
                    ariaLabel="Publish date"
                  />
                ) : (
                  <span>
                    {formatBlogDate(post.date)}
                    {post.updatedAt &&
                    post.updatedAt.slice(0, 10) !== (post.date || "").slice(0, 10)
                      ? ` · Updated ${formatBlogDate(post.updatedAt)}`
                      : ""}
                  </span>
                )}
              </div>
            </div>

            <InlineEditable
              as="h1"
              editable={editable}
              multiline
              value={post.title}
              onChange={(title) => {
                const patch: Partial<BlogPost> = { title };
                if (!slugTouched) {
                  patch.slug = slugifyTitle(title);
                }
                update(patch);
              }}
              placeholder="Enter blog post title..."
              className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              ariaLabel="Blog title"
            />

            {editable && (
              <div className="flex flex-wrap items-center gap-2 bg-light-surface-container-low border border-light-outline-variant rounded px-4 py-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  URL SLUG: /blogs/
                </span>
                <input
                  type="text"
                  value={post.slug}
                  aria-label="Blog URL slug"
                  onChange={(e) => {
                    onSlugTouched?.();
                    update({ slug: slugifyTitle(e.target.value) });
                  }}
                  placeholder="auto-generated-from-title"
                  className="flex-1 min-w-[200px] bg-light-surface border border-light-outline-variant rounded px-2.5 py-1 font-mono text-label-sm text-light-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            )}

            <InlineEditable
              as="p"
              editable={editable}
              multiline
              value={post.excerpt}
              onChange={(excerpt) => update({ excerpt })}
              placeholder="Write a concise summary / excerpt for cards and SEO..."
              className="font-body text-body-lg text-light-on-surface-variant text-pretty"
              ariaLabel="Blog excerpt"
            />

            {/* Tags Row */}
            {(editable || (post.tags && post.tags.length > 0)) && (
              <div className="flex flex-wrap items-center gap-2">
                {(post.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant"
                  >
                    <span>#{tag}</span>
                    {editable && (
                      <button
                        type="button"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() =>
                          update({
                            tags: (post.tags || []).filter((t) => t !== tag),
                          })
                        }
                        className="hover:text-light-error leading-none"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {editable && (
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newTag.trim()) {
                          e.preventDefault();
                          if (!(post.tags || []).includes(newTag.trim())) {
                            update({
                              tags: [...(post.tags || []), newTag.trim()],
                            });
                          }
                          setNewTag("");
                        }
                      }}
                      placeholder="+ Add tag & Enter"
                      className="w-36 rounded-full border border-dashed border-light-outline bg-light-surface px-3 py-1 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-0"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    person
                  </span>
                </div>
                <div className="flex flex-col flex-1">
                  <InlineEditable
                    editable={editable}
                    value={post.author}
                    onChange={(author) => update({ author })}
                    placeholder="Author Name"
                    className="font-title text-title-md text-light-on-surface"
                    ariaLabel="Author name"
                  />
                  <InlineEditable
                    editable={editable}
                    value={post.authorRole}
                    onChange={(authorRole) => update({ authorRole })}
                    placeholder="Author Role / Title"
                    className="font-body text-body-sm text-light-on-surface-variant"
                    ariaLabel="Author role"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cover Image (with Drag-and-Drop upload in Edit Mode) */}
          <div className="flex flex-col gap-2">
            {post.image ? (
              <div className="relative border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
                <img
                  src={post.image}
                  alt={post.imageAlt || post.title}
                  width={1344}
                  height={756}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-72 md:h-96 lg:h-[460px] object-cover block"
                />
                {editable && (
                  <div className="p-4 bg-light-surface border-t border-light-outline-variant flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                        Cover Image
                      </span>
                      <button
                        type="button"
                        onClick={() => update({ image: "" })}
                        className="font-label text-label-md text-light-error hover:underline"
                      >
                        Remove Cover
                      </button>
                    </div>
                    <ImageDropzone
                      compact
                      label="Drop a new cover image to replace, or click to browse"
                      sublabel="Uploads immediately · JPG, PNG, WebP, or AVIF"
                      onUploaded={(files) => {
                        if (files[0]) {
                          update({
                            image: files[0].url,
                            imageAlt: post.title || files[0].filename,
                          });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              editable && (
                <ImageDropzone
                  label="Drag & drop a cover thumbnail image here, or click to browse"
                  sublabel="Recommended 16:9 widescreen · JPG, PNG, WebP, or AVIF"
                  onUploaded={(files) => {
                    if (files[0]) {
                      update({
                        image: files[0].url,
                        imageAlt: post.title || files[0].filename,
                      });
                    }
                  }}
                />
              )
            )}
          </div>

          {/* Editorial Content (Clean Single-Column max-w-4xl) */}
          <div
            className={
              editable
                ? "max-w-4xl flex flex-col gap-6 pt-4"
                : "max-w-4xl blog-prose pt-2"
            }
          >
            {post.blocks.map((block, index) => {
              if (!editable) {
                if (block.type === "heading") {
                  return block.level === 2 ? (
                    <h2 key={block.id} className="text-balance">
                      {block.text}
                    </h2>
                  ) : (
                    <h3 key={block.id} className="text-balance">
                      {block.text}
                    </h3>
                  );
                }

                if (block.type === "paragraph") {
                  return (
                    <p key={block.id} className="text-pretty">
                      <RichInlineText text={block.text} />
                    </p>
                  );
                }

                if (block.type === "list") {
                  const ListTag = block.ordered ? "ol" : "ul";
                  return (
                    <ListTag key={block.id}>
                      {block.items.map((item, idx) => (
                        <li key={idx}>
                          <RichInlineText text={item} />
                        </li>
                      ))}
                    </ListTag>
                  );
                }

                if (block.type === "quote") {
                  return (
                    <blockquote key={block.id}>
                      <p>
                        <RichInlineText text={block.text} />
                      </p>
                    </blockquote>
                  );
                }

                if (block.type === "image" && block.url) {
                  return (
                    <figure key={block.id} className="my-6 flex flex-col gap-2">
                      <img
                        src={block.url}
                        alt={block.alt || "Article visual"}
                        width={1344}
                        height={756}
                        loading="lazy"
                        decoding="async"
                        className="w-full max-h-[420px] object-cover block"
                      />
                      {block.caption && (
                        <figcaption className="font-body text-body-sm text-light-on-surface-variant">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }

                return null;
              }

              // Editable Block Card (WYSIWYG inline styling matching live layout)
              return (
                <div
                  key={block.id}
                  className="group relative rounded-lg border border-light-outline-variant hover:border-light-primary/60 bg-light-surface p-4 flex flex-col gap-3 transition-colors"
                >
                  {/* Block Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
                    <div className="flex items-center gap-2">
                      <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                        {block.type === "heading"
                          ? `Heading H${block.level}`
                          : block.type === "list"
                            ? block.ordered
                              ? "Numbered List"
                              : "Bullet List"
                            : block.type}
                      </span>

                      {block.type === "heading" && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateBlocks(
                                post.blocks.map((b) =>
                                  b.id === block.id && b.type === "heading"
                                    ? { ...b, level: 2 }
                                    : b,
                                ),
                              )
                            }
                            className={`px-2 py-0.5 rounded font-mono text-label-sm ${
                              block.level === 2
                                ? "bg-light-primary text-light-on-primary"
                                : "bg-light-surface-container text-light-on-surface-variant"
                            }`}
                          >
                            H2
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateBlocks(
                                post.blocks.map((b) =>
                                  b.id === block.id && b.type === "heading"
                                    ? { ...b, level: 3 }
                                    : b,
                                ),
                              )
                            }
                            className={`px-2 py-0.5 rounded font-mono text-label-sm ${
                              block.level === 3
                                ? "bg-light-primary text-light-on-primary"
                                : "bg-light-surface-container text-light-on-surface-variant"
                            }`}
                          >
                            H3
                          </button>
                        </div>
                      )}

                      {block.type === "paragraph" && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            title="Wrap selected text in **bold**"
                            onClick={() => wrapSelection(block.id, "**")}
                            className="px-2 py-0.5 rounded border border-light-outline-variant hover:bg-light-primary-container font-label text-label-md text-light-on-surface"
                          >
                            <strong>B</strong>
                          </button>
                          <button
                            type="button"
                            title="Wrap selected text in *italic*"
                            onClick={() => wrapSelection(block.id, "*")}
                            className="px-2 py-0.5 rounded border border-light-outline-variant hover:bg-light-primary-container font-label text-label-md text-light-on-surface italic"
                          >
                            I
                          </button>
                        </div>
                      )}

                      {block.type === "list" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateBlocks(
                              post.blocks.map((b) =>
                                b.id === block.id && b.type === "list"
                                  ? { ...b, ordered: !b.ordered }
                                  : b,
                              ),
                            )
                          }
                          className="px-2 py-0.5 rounded border border-light-outline-variant hover:bg-light-primary-container font-label text-label-md text-light-on-surface"
                        >
                          Switch to {block.ordered ? "Bullets" : "Numbers"}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Move block up"
                        disabled={index === 0}
                        onClick={() => moveBlock(index, -1)}
                        className="w-7 h-7 rounded border border-light-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container-low disabled:opacity-30"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          arrow_upward
                        </span>
                      </button>
                      <button
                        type="button"
                        title="Move block down"
                        disabled={index === post.blocks.length - 1}
                        onClick={() => moveBlock(index, 1)}
                        className="w-7 h-7 rounded border border-light-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container-low disabled:opacity-30"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          arrow_downward
                        </span>
                      </button>
                      <button
                        type="button"
                        title="Delete block"
                        onClick={() => deleteBlock(block.id)}
                        className="w-7 h-7 rounded border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          delete
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Block Content Editor */}
                  {block.type === "heading" && (
                    <InlineEditable
                      editable
                      value={block.text}
                      onChange={(text) =>
                        updateBlocks(
                          post.blocks.map((b) =>
                            b.id === block.id && b.type === "heading"
                              ? { ...b, text }
                              : b,
                          ),
                        )
                      }
                      className={
                        block.level === 2
                          ? "font-headline text-headline-md text-light-on-surface"
                          : "font-headline text-headline-sm text-light-on-surface"
                      }
                    />
                  )}

                  {block.type === "paragraph" && (
                    <textarea
                      ref={(el) => {
                        paragraphRefs.current[block.id] = el;
                      }}
                      rows={3}
                      value={block.text}
                      onChange={(e) =>
                        updateBlocks(
                          post.blocks.map((b) =>
                            b.id === block.id && b.type === "paragraph"
                              ? { ...b, text: e.target.value }
                              : b,
                          ),
                        )
                      }
                      className="w-full rounded border border-dashed border-light-primary/40 hover:border-light-primary focus:border-light-primary focus:border-solid bg-transparent px-3 py-2 font-body text-body-lg text-light-on-surface-variant focus:ring-0"
                    />
                  )}

                  {block.type === "list" && (
                    <div className="flex flex-col gap-2">
                      {block.items.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="flex items-center gap-2"
                        >
                          <span className="font-mono text-label-sm text-light-primary w-5 text-right shrink-0">
                            {block.ordered ? `${itemIdx + 1}.` : "•"}
                          </span>
                          <input
                            type="text"
                            value={item}
                            onChange={(e) =>
                              updateBlocks(
                                post.blocks.map((b) =>
                                  b.id === block.id && b.type === "list"
                                    ? {
                                        ...b,
                                        items: b.items.map((it, i) =>
                                          i === itemIdx ? e.target.value : it,
                                        ),
                                      }
                                    : b,
                                ),
                              )
                            }
                            className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                          />
                          <button
                            type="button"
                            title="Remove list item"
                            onClick={() =>
                              updateBlocks(
                                post.blocks.map((b) =>
                                  b.id === block.id && b.type === "list"
                                    ? {
                                        ...b,
                                        items: b.items.filter(
                                          (_, i) => i !== itemIdx,
                                        ),
                                      }
                                    : b,
                                ),
                              )
                            }
                            className="text-light-on-surface-variant hover:text-light-error p-1"
                          >
                            <span
                              className="material-symbols-outlined text-[16px]"
                              aria-hidden="true"
                            >
                              close
                            </span>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateBlocks(
                            post.blocks.map((b) =>
                              b.id === block.id && b.type === "list"
                                ? { ...b, items: [...b.items, "New item"] }
                                : b,
                            ),
                          )
                        }
                        className="inline-flex items-center gap-1 font-label text-label-md text-light-primary w-fit pl-7"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          add
                        </span>
                        <span>Add List Item</span>
                      </button>
                    </div>
                  )}

                  {block.type === "quote" && (
                    <div className="border-l-4 border-light-primary pl-4">
                      <InlineEditable
                        editable
                        multiline
                        value={block.text}
                        onChange={(text) =>
                          updateBlocks(
                            post.blocks.map((b) =>
                              b.id === block.id && b.type === "quote"
                                ? { ...b, text }
                                : b,
                            ),
                          )
                        }
                        className="font-body text-body-lg text-light-on-surface italic"
                      />
                    </div>
                  )}

                  {block.type === "image" && (
                    <div className="flex flex-col gap-2">
                      {block.url ? (
                        <div className="border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
                          <img
                            src={block.url}
                            alt={block.alt || "Inline image"}
                            width={1344}
                            height={756}
                            loading="lazy"
                            decoding="async"
                            className="w-full max-h-80 object-cover block"
                          />
                        </div>
                      ) : null}
                      <ImageDropzone
                        compact
                        label={
                          block.url
                            ? "Drop a replacement inline image, or click to browse"
                            : "Drag & drop an inline article image, or click to browse"
                        }
                        onUploaded={(files) => {
                          if (files[0]) {
                            updateBlocks(
                              post.blocks.map((b) =>
                                b.id === block.id && b.type === "image"
                                  ? {
                                      ...b,
                                      url: files[0].url,
                                      alt: b.alt || files[0].filename,
                                    }
                                  : b,
                              ),
                            );
                          }
                        }}
                      />
                      <input
                        type="text"
                        value={block.caption || ""}
                        placeholder="Optional image caption..."
                        onChange={(e) =>
                          updateBlocks(
                            post.blocks.map((b) =>
                              b.id === block.id && b.type === "image"
                                ? { ...b, caption: e.target.value }
                                : b,
                            ),
                          )
                        }
                        className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Rich Content Block Bar */}
            {editable && (
              <div className="rounded-lg border-2 border-dashed border-light-outline/60 bg-light-surface-container-low p-4 flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md tracking-wider uppercase text-light-on-surface-variant mr-1">
                  Add Content Block:
                </span>
                <button
                  type="button"
                  onClick={() => addBlock("heading")}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    title
                  </span>
                  <span>Heading</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("paragraph")}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    notes
                  </span>
                  <span>Paragraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("list", false)}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    format_list_bulleted
                  </span>
                  <span>Bullet List</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("list", true)}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    format_list_numbered
                  </span>
                  <span>Numbered List</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("quote")}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    format_quote
                  </span>
                  <span>Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("image")}
                  className="inline-flex items-center gap-1 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary px-3 py-1.5 font-label text-label-md text-light-on-surface transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    image
                  </span>
                  <span>Inline Image</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* 2. Blog FAQ Accordion (Shown on Every Blog Post) */}
      {!editable && effectiveFaqs.length > 0 && (
        <FaqAccordionBlock
          id="faq"
          eyebrow={post.faqEyebrow || "CLARITY & GOVERNANCE"}
          heading={post.faqHeading || "Frequently Asked Questions"}
          items={effectiveFaqs}
          background="slate"
        />
      )}

      {/* 3. Related Articles (Public View Only) */}
      {!editable && relatedPosts.length > 0 && (
        <section className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                  Continue Reading
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
                  More From the Flexespaces Journal
                </h2>
              </div>
              <Link
                href="/blogs"
                className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change"
              >
                <span>View All Blogs</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {relatedPosts.map((related) => (
                <article
                  key={related.slug}
                  className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change"
                >
                  <div>
                    <Link
                      href={`/blogs/${related.slug}`}
                      className="block overflow-hidden border-b border-light-outline-variant"
                    >
                      <img
                        src={related.image || "/images/hero-coworking.jpg"}
                        alt={related.imageAlt || related.title}
                        width={1344}
                        height={756}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-44 object-cover block"
                      />
                    </Link>
                    <div className="p-6 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                          {related.category}
                        </span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          {related.readTime}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-light-on-surface text-balance">
                        <Link
                          href={`/blogs/${related.slug}`}
                          className="hover:text-light-primary transition-colors duration-state-change"
                        >
                          {related.title}
                        </Link>
                      </h3>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatBlogDate(related.date)}
                    </span>
                    <Link
                      href={`/blogs/${related.slug}`}
                      className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                    >
                      <span>Read</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Contact CTA Band (Public View Only) */}
      {!editable && (
        <section
          id="contact"
          className="bg-light-surface-container-low border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Book a Tour
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
                Ready to See Flexespaces in Person?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Share your seat count or stay dates and our Gurugram team will
                schedule a walkthrough within 24 hours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+book+a+tour+at+Flexespaces%21"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Request a Callback / Book a Tour</span>
              </a>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

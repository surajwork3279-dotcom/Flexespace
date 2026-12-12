"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { BlogBlock, BlogPost } from "@/lib/types";
import { ImageDropzone } from "./ImageDropzone";
import { InlineEditable } from "./InlineEditable";
import { RichInlineText } from "./RichInlineText";

interface BlogPostViewProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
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
  editable = false,
  slugTouched = false,
  onSlugTouched,
  onChange,
}: BlogPostViewProps) {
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
      <article className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col gap-gutter-xl">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-gutter-xs"
          >
            {editable ? (
              <span className="font-body text-body-sm text-on-surface-variant">
                Home
              </span>
            ) : (
              <Link
                href="/"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Home
              </Link>
            )}
            <span
              className="font-body text-body-sm text-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            {editable ? (
              <span className="font-body text-body-sm text-on-surface-variant">
                Blog
              </span>
            ) : (
              <Link
                href="/blog"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Blog
              </Link>
            )}
            <span
              className="font-body text-body-sm text-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            <span
              className="font-label text-label-md text-on-surface"
              data-design-text-token="label-md"
            >
              {post.category || "UNCATEGORIZED"}
            </span>
          </nav>

          {/* Title & Metadata */}
          <header className="max-w-4xl flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {editable && (
                <div className="inline-flex items-center rounded-sm border border-outline bg-surface-container-low p-0.5">
                  <button
                    type="button"
                    onClick={() => update({ status: "published" })}
                    className={`px-gutter-sm py-1 rounded-sm font-mono text-mono-sm transition-colors ${
                      post.status === "published"
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    PUBLISHED
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ status: "draft" })}
                    className={`px-gutter-sm py-1 rounded-sm font-mono text-mono-sm transition-colors ${
                      post.status === "draft"
                        ? "bg-on-surface text-on-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    DRAFT
                  </button>
                </div>
              )}

              <span className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-md py-gutter-xs">
                <InlineEditable
                  editable={editable}
                  value={post.category}
                  onChange={(category) =>
                    update({ category: category.toUpperCase() })
                  }
                  placeholder="CATEGORY"
                  className="font-mono text-mono-sm uppercase"
                  dataDesignTextToken="mono-sm"
                  ariaLabel="Blog category"
                />
              </span>

              <span
                className="inline-flex items-center rounded-full bg-surface-container text-on-surface px-gutter-md py-gutter-xs border border-outline font-mono text-mono-sm tabular-nums"
                data-design-text-token="mono-sm"
              >
                {post.readTime}
              </span>

              <div className="inline-flex items-center gap-1 font-mono text-mono-sm text-on-surface-variant tabular-nums">
                <span>PUBLISHED</span>
                <InlineEditable
                  editable={editable}
                  value={post.date}
                  onChange={(date) => update({ date })}
                  placeholder="Dec 12, 2026"
                  className="font-mono text-mono-sm text-on-surface-variant uppercase tabular-nums"
                  dataDesignTextToken="mono-sm"
                  ariaLabel="Publish date"
                />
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
              className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
              dataDesignTextToken="display-lg"
              ariaLabel="Blog title"
            />

            {editable && (
              <div className="flex flex-wrap items-center gap-gutter-xs bg-surface-container-low border border-outline rounded-sm px-gutter-md py-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  URL SLUG: /blog/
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
                  className="flex-1 min-w-[200px] bg-surface border border-outline rounded-sm px-gutter-sm py-1 font-mono text-mono-sm text-primary focus:border-primary focus:ring-1 focus:ring-primary"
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
              className="font-body text-body-lg text-on-surface-variant text-pretty"
              dataDesignTextToken="body-lg"
              ariaLabel="Blog excerpt"
            />

            {/* Tags Row */}
            {(editable || (post.tags && post.tags.length > 0)) && (
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {(post.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-surface-container-low border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface-variant"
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
                        className="hover:text-error leading-none"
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
                      className="w-36 rounded-full border border-dashed border-outline-variant bg-surface px-gutter-sm py-1 font-body text-body-sm text-on-surface focus:border-primary focus:ring-0"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm flex-1 min-w-[240px]">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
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
                    className="font-title text-title-md text-on-surface"
                    dataDesignTextToken="title-md"
                    ariaLabel="Author name"
                  />
                  <InlineEditable
                    editable={editable}
                    value={post.authorRole}
                    onChange={(authorRole) => update({ authorRole })}
                    placeholder="Author Role / Title"
                    className="font-body text-body-sm text-on-surface-variant"
                    dataDesignTextToken="body-sm"
                    ariaLabel="Author role"
                  />
                </div>
              </div>

              {!editable && (
                <Link
                  href="/blog"
                  className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    arrow_back
                  </span>
                  <span data-design-text-token="label-md">All Articles</span>
                </Link>
              )}
            </div>
          </header>

          {/* Cover Image (with Drag-and-Drop upload in Edit Mode) */}
          <div className="flex flex-col gap-gutter-sm">
            {post.image ? (
              <div className="relative border border-outline rounded-lg overflow-hidden bg-surface-container-low">
                <img
                  src={post.image}
                  alt={post.imageAlt || post.title}
                  className="w-full h-72 md:h-96 lg:h-[460px] object-cover block"
                />
                {editable && (
                  <div className="p-gutter-md bg-surface border-t border-outline flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary">
                        COVER IMAGE
                      </span>
                      <button
                        type="button"
                        onClick={() => update({ image: "" })}
                        className="font-label text-label-md text-error hover:underline"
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
          <div className="max-w-4xl flex flex-col gap-gutter-lg pt-gutter-md">
            {post.blocks.map((block, index) => {
              if (!editable) {
                if (block.type === "heading") {
                  return block.level === 2 ? (
                    <h2
                      key={block.id}
                      className="font-headline text-headline-md text-on-surface text-balance pt-gutter-sm"
                      data-design-text-token="headline-md"
                    >
                      {block.text}
                    </h2>
                  ) : (
                    <h3
                      key={block.id}
                      className="font-headline text-headline-sm text-on-surface text-balance pt-gutter-xs"
                      data-design-text-token="headline-sm"
                    >
                      {block.text}
                    </h3>
                  );
                }

                if (block.type === "paragraph") {
                  return (
                    <p
                      key={block.id}
                      className="font-body text-body-lg text-on-surface-variant text-pretty"
                      data-design-text-token="body-lg"
                    >
                      <RichInlineText text={block.text} />
                    </p>
                  );
                }

                if (block.type === "list") {
                  const ListTag = block.ordered ? "ol" : "ul";
                  return (
                    <ListTag
                      key={block.id}
                      className={`flex flex-col gap-gutter-sm pl-gutter-lg font-body text-body-lg text-on-surface-variant ${
                        block.ordered ? "list-decimal" : "list-disc"
                      }`}
                    >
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
                    <blockquote
                      key={block.id}
                      className="border-l-4 border-primary bg-surface-container-low rounded-r-lg px-gutter-lg py-gutter-md font-body text-body-lg text-on-surface italic"
                    >
                      <RichInlineText text={block.text} />
                    </blockquote>
                  );
                }

                if (block.type === "image" && block.url) {
                  return (
                    <figure
                      key={block.id}
                      className="flex flex-col gap-gutter-xs my-gutter-sm"
                    >
                      <div className="border border-outline rounded-lg overflow-hidden bg-surface-container-low">
                        <img
                          src={block.url}
                          alt={block.alt || "Article visual"}
                          className="w-full max-h-[420px] object-cover block"
                        />
                      </div>
                      {block.caption && (
                        <figcaption className="font-body text-body-sm text-on-surface-variant">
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
                  className="group relative rounded-lg border border-outline hover:border-primary/60 bg-surface p-gutter-md flex flex-col gap-gutter-sm transition-colors"
                >
                  {/* Block Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-outline">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary uppercase">
                        {block.type === "heading"
                          ? `HEADING H${block.level}`
                          : block.type === "list"
                            ? block.ordered
                              ? "NUMBERED LIST"
                              : "BULLET LIST"
                            : block.type.toUpperCase()}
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
                            className={`px-1.5 py-0.5 rounded-sm font-mono text-mono-sm ${
                              block.level === 2
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container text-on-surface-variant"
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
                            className={`px-1.5 py-0.5 rounded-sm font-mono text-mono-sm ${
                              block.level === 3
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container text-on-surface-variant"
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
                            className="px-2 py-0.5 rounded-sm border border-outline hover:bg-primary-container font-label text-label-md text-on-surface"
                          >
                            <strong>B</strong>
                          </button>
                          <button
                            type="button"
                            title="Wrap selected text in *italic*"
                            onClick={() => wrapSelection(block.id, "*")}
                            className="px-2 py-0.5 rounded-sm border border-outline hover:bg-primary-container font-label text-label-md text-on-surface italic"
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
                          className="px-2 py-0.5 rounded-sm border border-outline hover:bg-primary-container font-mono text-mono-sm text-on-surface"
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
                        className="w-7 h-7 rounded-sm border border-outline inline-flex items-center justify-center hover:bg-surface-container-low disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          arrow_upward
                        </span>
                      </button>
                      <button
                        type="button"
                        title="Move block down"
                        disabled={index === post.blocks.length - 1}
                        onClick={() => moveBlock(index, 1)}
                        className="w-7 h-7 rounded-sm border border-outline inline-flex items-center justify-center hover:bg-surface-container-low disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          arrow_downward
                        </span>
                      </button>
                      <button
                        type="button"
                        title="Delete block"
                        onClick={() => deleteBlock(block.id)}
                        className="w-7 h-7 rounded-sm border border-outline inline-flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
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
                          ? "font-headline text-headline-md text-on-surface"
                          : "font-headline text-headline-sm text-on-surface"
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
                      className="w-full rounded-sm border border-dashed border-primary/40 hover:border-primary focus:border-primary focus:border-solid bg-transparent px-gutter-sm py-gutter-xs font-body text-body-lg text-on-surface-variant focus:ring-0"
                    />
                  )}

                  {block.type === "list" && (
                    <div className="flex flex-col gap-gutter-sm">
                      {block.items.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="flex items-center gap-gutter-sm"
                        >
                          <span className="font-mono text-mono-sm text-primary w-5 text-right shrink-0">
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
                            className="flex-1 rounded-sm border border-outline bg-surface px-gutter-sm py-1.5 font-body text-body-md text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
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
                            className="text-on-surface-variant hover:text-error p-1"
                          >
                            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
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
                        className="inline-flex items-center gap-1 font-label text-label-md text-primary w-fit pl-7"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          add
                        </span>
                        <span>Add List Item</span>
                      </button>
                    </div>
                  )}

                  {block.type === "quote" && (
                    <div className="border-l-4 border-primary pl-gutter-md">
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
                        className="font-body text-body-lg text-on-surface italic"
                      />
                    </div>
                  )}

                  {block.type === "image" && (
                    <div className="flex flex-col gap-gutter-sm">
                      {block.url ? (
                        <div className="border border-outline rounded-lg overflow-hidden bg-surface-container-low">
                          <img
                            src={block.url}
                            alt={block.alt || "Inline image"}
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
                        className="w-full rounded-sm border border-outline bg-surface px-gutter-sm py-1.5 font-body text-body-sm text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Rich Content Block Bar */}
            {editable && (
              <div className="rounded-lg border-2 border-dashed border-outline-variant/60 bg-surface-container-low p-gutter-md flex flex-wrap items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant mr-gutter-xs">
                  ADD CONTENT BLOCK:
                </span>
                <button
                  type="button"
                  onClick={() => addBlock("heading")}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    title
                  </span>
                  <span>Heading</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("paragraph")}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    notes
                  </span>
                  <span>Paragraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("list", false)}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    format_list_bulleted
                  </span>
                  <span>Bullet List</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("list", true)}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    format_list_numbered
                  </span>
                  <span>Numbered List</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("quote")}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    format_quote
                  </span>
                  <span>Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("image")}
                  className="inline-flex items-center gap-1 rounded-sm bg-surface border border-outline hover:border-primary hover:text-primary px-gutter-sm py-1.5 font-label text-label-md text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    image
                  </span>
                  <span>Inline Image</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* 2. Related Articles (Public View Only) */}
      {!editable && relatedPosts.length > 0 && (
        <section className="bg-surface-container-low border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  CONTINUE READING
                </span>
                <h2
                  className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
                  data-design-text-token="headline-md"
                >
                  More From the Flexespaces Journal
                </h2>
              </div>
              <Link
                href="/blog"
                className="font-label text-label-lg text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
              >
                <span data-design-text-token="label-lg">View All Blogs</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {relatedPosts.map((related) => (
                <article
                  key={related.slug}
                  className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
                >
                  <div>
                    <Link
                      href={`/blog/${related.slug}`}
                      className="block overflow-hidden border-b border-outline"
                    >
                      <img
                        src={related.image || "/images/hero-coworking.jpg"}
                        alt={related.imageAlt || related.title}
                        className="w-full h-44 object-cover block"
                      />
                    </Link>
                    <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span
                          className="font-mono text-mono-sm text-primary"
                          data-design-text-token="mono-sm"
                        >
                          {related.category}
                        </span>
                        <span
                          className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                          data-design-text-token="mono-sm"
                        >
                          {related.readTime}
                        </span>
                      </div>
                      <h3
                        className="font-title text-title-md text-on-surface text-balance"
                        data-design-text-token="title-md"
                      >
                        <Link
                          href={`/blog/${related.slug}`}
                          className="hover:text-primary transition-colors duration-state-change"
                        >
                          {related.title}
                        </Link>
                      </h3>
                    </div>
                  </div>
                  <footer className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline flex items-center justify-between gap-gutter-sm">
                    <span
                      className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      {related.date}
                    </span>
                    <Link
                      href={`/blog/${related.slug}`}
                      className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                    >
                      <span>Read</span>
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Contact CTA Band (Public View Only) */}
      {!editable && (
        <section id="contact" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                BOOK A TOUR
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
                data-design-text-token="headline-md"
              >
                Ready to See Flexespaces in Person?
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Share your seat count or stay dates and our Gurugram team will
                schedule a walkthrough within 24 hours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+book+a+tour+at+Flexespaces%21"
                target="_blank"
                rel="noopener noreferrer"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="font-label text-label-lg"
                  data-design-text-token="label-lg"
                >
                  Request a Callback / Book a Tour
                </span>
              </a>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

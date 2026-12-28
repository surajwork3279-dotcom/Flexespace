"use client";

import { useState } from "react";
import { validateHtmlSnippet } from "@/lib/seo/html-validator";
import type { SeoMetadata } from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

export interface PageImageAuditRow {
  key: string;
  label: string;
  url: string;
  alt: string;
  onChangeAlt: (nextAlt: string) => void;
}

interface SeoEditorPanelProps {
  slug: string;
  slugPrefix?: string;
  onSlugChange?: (nextSlug: string) => void;
  slugDisabled?: boolean;
  slugStatus?: { checking?: boolean; available?: boolean; reason?: string };
  siteUrl: string;
  seo: SeoMetadata;
  onChangeSeo: (next: SeoMetadata) => void;
  canEditAdvancedSeo: boolean;
  canEditCustomCode: boolean;
  customHead: string;
  customFooter: string;
  onChangeCustomHead?: (val: string) => void;
  onChangeCustomFooter?: (val: string) => void;
  sitemapInclude?: boolean;
  sitemapPriority?: number;
  sitemapChangefreq?: string;
  onChangeSitemap?: (patch: {
    sitemapInclude?: boolean;
    sitemapPriority?: number;
    sitemapChangefreq?: string;
  }) => void;
  imageAuditRows?: PageImageAuditRow[];
}

export function SeoEditorPanel({
  slug,
  slugPrefix = "",
  onSlugChange,
  slugDisabled = false,
  slugStatus,
  siteUrl,
  seo,
  onChangeSeo,
  canEditAdvancedSeo,
  canEditCustomCode,
  customHead,
  customFooter,
  onChangeCustomHead,
  onChangeCustomFooter,
  sitemapInclude,
  sitemapPriority,
  sitemapChangefreq,
  onChangeSitemap,
  imageAuditRows = [],
}: SeoEditorPanelProps) {
  const [serpMode, setSerpMode] = useState<"desktop" | "mobile">("desktop");
  const [pickerTarget, setPickerTarget] = useState<"og" | "twitter" | null>(null);
  const [showCodePreview, setShowCodePreview] = useState(false);

  const cleanSite = (siteUrl || "https://flexespaces.com").replace(/\/+$/, "");
  const fullPath = slugPrefix
    ? `${slugPrefix}${slug.replace(/^\/+/, "")}`
    : slug.startsWith("/")
      ? slug
      : `/${slug}`;
  const fullUrl = fullPath === "/" ? `${cleanSite}/` : `${cleanSite}${fullPath}`;

  const titleLen = (seo.metaTitle || "").length;
  const descLen = (seo.metaDescription || "").length;

  const headValidation = validateHtmlSnippet(customHead, "head");
  const footerValidation = validateHtmlSnippet(customFooter, "footer");

  function update(patch: Partial<SeoMetadata>) {
    onChangeSeo({ ...seo, ...patch });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Live SERP Preview */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-title text-title-md text-light-on-surface">
              Search Engine Preview (Google SERP)
            </h4>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              All values below render directly inside server-side HTML <code>&lt;head&gt;</code>.
            </p>
          </div>
          <div className="inline-flex rounded border border-light-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={() => setSerpMode("desktop")}
              className={`px-3 py-1.5 font-label text-label-sm ${
                serpMode === "desktop"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setSerpMode("mobile")}
              className={`px-3 py-1.5 font-label text-label-sm ${
                serpMode === "mobile"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Mobile
            </button>
          </div>
        </div>

        <div
          className={`rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 ${
            serpMode === "mobile" ? "max-w-sm" : "max-w-2xl"
          }`}
        >
          <div className="font-mono text-label-sm text-light-on-surface-variant truncate">
            {seo.autoCanonical !== false || !seo.canonicalUrl
              ? fullUrl
              : seo.canonicalUrl}
          </div>
          <div className="font-title text-title-lg text-light-primary mt-0.5 line-clamp-1">
            {seo.metaTitle || "Untitled Page — Flexespaces"}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1 line-clamp-2">
            {seo.metaDescription ||
              "Add a concise, compelling meta description (120–160 characters) for search results."}
          </p>
        </div>
      </div>

      {/* Core On-Page Meta & URL Slug */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="font-label text-label-md text-light-on-surface">
              Meta Title
            </label>
            <span
              className={`font-mono text-label-sm ${
                titleLen >= 45 && titleLen <= 62
                  ? "text-emerald-700"
                  : titleLen > 62
                    ? "text-light-error"
                    : "text-light-on-surface-variant"
              }`}
            >
              {titleLen} / 60 chars
            </span>
          </div>
          <input
            type="text"
            value={seo.metaTitle || ""}
            onChange={(e) => update({ metaTitle: e.target.value })}
            placeholder="Page Title — Flexespaces"
            className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="font-label text-label-md text-light-on-surface">
              Meta Description
            </label>
            <span
              className={`font-mono text-label-sm ${
                descLen >= 115 && descLen <= 160
                  ? "text-emerald-700"
                  : descLen > 160
                    ? "text-light-error"
                    : "text-light-on-surface-variant"
              }`}
            >
              {descLen} / 160 chars
            </span>
          </div>
          <textarea
            rows={3}
            value={seo.metaDescription || ""}
            onChange={(e) => update({ metaDescription: e.target.value })}
            placeholder="Summarize this page clearly for search engine snippets..."
            className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
          />
        </div>

        {onSlugChange && (
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-light-on-surface">
              URL Slug / Permalink
            </label>
            <div className="flex items-center">
              {slugPrefix && (
                <span className="px-3 py-2.5 rounded-l border border-r-0 border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm text-light-on-surface-variant">
                  {slugPrefix}
                </span>
              )}
              <input
                type="text"
                value={slug}
                disabled={slugDisabled}
                onChange={(e) => onSlugChange(e.target.value)}
                className={`w-full ${slugPrefix ? "rounded-r" : "rounded"} border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-body-sm text-light-on-surface disabled:bg-light-surface-container-low focus:border-light-primary focus:outline-none`}
              />
            </div>
            {slugStatus?.checking && (
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                Checking URL uniqueness...
              </span>
            )}
            {slugStatus && !slugStatus.checking && slugStatus.available === false && (
              <span className="font-body text-body-sm text-light-error">
                {slugStatus.reason || "This URL is already in use."}
              </span>
            )}
          </div>
        )}

        {/* Canonical URL */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="font-label text-label-md text-light-on-surface">
              Canonical URL
            </label>
            <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                disabled={!canEditAdvancedSeo}
                checked={seo.autoCanonical !== false}
                onChange={(e) =>
                  update({
                    autoCanonical: e.target.checked,
                    canonicalUrl: e.target.checked ? fullUrl : seo.canonicalUrl || fullUrl,
                  })
                }
                className="rounded border-light-outline-variant text-light-primary"
              />
              <span>Auto self-referencing</span>
            </label>
          </div>
          <input
            type="url"
            disabled={!canEditAdvancedSeo || seo.autoCanonical !== false}
            value={seo.autoCanonical !== false ? fullUrl : seo.canonicalUrl || ""}
            onChange={(e) => update({ canonicalUrl: e.target.value })}
            placeholder={fullUrl}
            className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-body-sm text-light-on-surface disabled:bg-light-surface-container-low"
          />
        </div>
      </div>

      {/* Robots Directives & Sitemap */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h4 className="font-title text-title-md text-light-on-surface">
            Robots Meta Directives &amp; Sitemap Inclusion
          </h4>
          {!canEditAdvancedSeo && (
            <span className="font-mono text-label-sm text-light-on-surface-variant">
              Read-only for Editor role
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Indexing
            </label>
            <select
              disabled={!canEditAdvancedSeo}
              value={seo.robots?.index === false ? "noindex" : "index"}
              onChange={(e) =>
                update({
                  robots: {
                    ...(seo.robots || { index: true, follow: true }),
                    index: e.target.value === "index",
                  },
                })
              }
              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
            >
              <option value="index">index (Allow search engines)</option>
              <option value="noindex">noindex (Hide from search)</option>
            </select>
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Link Following
            </label>
            <select
              disabled={!canEditAdvancedSeo}
              value={seo.robots?.follow === false ? "nofollow" : "follow"}
              onChange={(e) =>
                update({
                  robots: {
                    ...(seo.robots || { index: true, follow: true }),
                    follow: e.target.value === "follow",
                  },
                })
              }
              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
            >
              <option value="follow">follow (Follow links)</option>
              <option value="nofollow">nofollow (Do not follow links)</option>
            </select>
          </div>

          {onChangeSitemap && (
            <>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                  XML Sitemap
                </label>
                <select
                  disabled={!canEditAdvancedSeo}
                  value={sitemapInclude === false ? "exclude" : "include"}
                  onChange={(e) =>
                    onChangeSitemap({
                      sitemapInclude: e.target.value === "include",
                    })
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
                >
                  <option value="include">Include in /sitemap.xml</option>
                  <option value="exclude">Exclude from Sitemap</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Priority
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    max={1.0}
                    step={0.1}
                    disabled={!canEditAdvancedSeo}
                    value={sitemapPriority ?? 0.8}
                    onChange={(e) =>
                      onChangeSitemap({
                        sitemapPriority: Number(e.target.value) || 0.8,
                      })
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-2.5 py-2 font-mono text-body-sm disabled:bg-light-surface-container-low"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Freq
                  </label>
                  <select
                    disabled={!canEditAdvancedSeo}
                    value={sitemapChangefreq || "weekly"}
                    onChange={(e) =>
                      onChangeSitemap({ sitemapChangefreq: e.target.value })
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-2 py-2 font-body text-body-sm disabled:bg-light-surface-container-low"
                  >
                    <option value="daily">daily</option>
                    <option value="weekly">weekly</option>
                    <option value="monthly">monthly</option>
                    <option value="yearly">yearly</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Open Graph & Twitter/X Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open Graph */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5">
          <h4 className="font-title text-title-md text-light-on-surface">
            Open Graph (Facebook / LinkedIn / WhatsApp)
          </h4>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              OG Title
            </label>
            <input
              type="text"
              value={seo.ogTitle || ""}
              onChange={(e) => update({ ogTitle: e.target.value })}
              placeholder={seo.metaTitle || "Fallback to Meta Title"}
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              OG Description
            </label>
            <textarea
              rows={2}
              value={seo.ogDescription || ""}
              onChange={(e) => update({ ogDescription: e.target.value })}
              placeholder={seo.metaDescription || "Fallback to Meta Description"}
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                OG Type
              </label>
              <select
                value={seo.ogType || "website"}
                onChange={(e) =>
                  update({
                    ogType: e.target.value as SeoMetadata["ogType"],
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              >
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="profile">profile</option>
                <option value="product">product</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                OG URL
              </label>
              <input
                type="text"
                value={seo.ogUrl || ""}
                onChange={(e) => update({ ogUrl: e.target.value })}
                placeholder={fullUrl}
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
            </div>
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              OG Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.ogImage || ""}
                onChange={(e) => update({ ogImage: e.target.value })}
                placeholder="/images/hero-coworking.jpg"
                className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("og")}
                className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-3 py-2 font-label text-label-sm shrink-0"
              >
                Media Library
              </button>
            </div>
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              OG Image ALT Text
            </label>
            <input
              type="text"
              value={seo.ogImageAlt || ""}
              onChange={(e) => update({ ogImageAlt: e.target.value })}
              placeholder="Descriptive ALT text for social share image"
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            />
          </div>
        </div>

        {/* Twitter / X Card */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5">
          <h4 className="font-title text-title-md text-light-on-surface">
            Twitter / X Card Metadata
          </h4>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Card Type
            </label>
            <select
              value={seo.twitterCard || "summary_large_image"}
              onChange={(e) =>
                update({
                  twitterCard: e.target.value as SeoMetadata["twitterCard"],
                })
              }
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            >
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Twitter Title
            </label>
            <input
              type="text"
              value={seo.twitterTitle || ""}
              onChange={(e) => update({ twitterTitle: e.target.value })}
              placeholder="Fallback to OG / Meta Title"
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Twitter Description
            </label>
            <textarea
              rows={2}
              value={seo.twitterDescription || ""}
              onChange={(e) => update({ twitterDescription: e.target.value })}
              placeholder="Fallback to OG / Meta Description"
              className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
              Twitter Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.twitterImage || ""}
                onChange={(e) => update({ twitterImage: e.target.value })}
                placeholder="Fallback to OG Image"
                className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("twitter")}
                className="rounded border border-light-primary text-light-primary hover:bg-light-primary-container px-3 py-2 font-label text-label-sm shrink-0"
              >
                Media Library
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Image ALT Text Audit */}
      {imageAuditRows.length > 0 && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="font-title text-title-md text-light-on-surface">
              Page Image ALT Text Inspector ({imageAuditRows.length})
            </h4>
            <span className="font-mono text-label-sm text-light-on-surface-variant">
              {imageAuditRows.filter((r) => !r.alt.trim()).length} missing ALT
            </span>
          </div>
          <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md">
            {imageAuditRows.map((row) => (
              <div
                key={row.key}
                className="p-3 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.url}
                  alt={row.alt || row.label}
                  className="w-16 h-12 rounded object-cover border border-light-outline-variant shrink-0"
                />
                <div className="flex-1 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {row.label}
                  </span>
                  <input
                    type="text"
                    value={row.alt}
                    onChange={(e) => row.onChangeAlt(e.target.value)}
                    placeholder="Enter descriptive ALT text for SEO & accessibility..."
                    className={`w-full rounded border px-3 py-1.5 font-body text-body-sm ${
                      row.alt.trim()
                        ? "border-light-outline-variant"
                        : "border-amber-400 bg-amber-50/40"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controlled Custom Head / Footer Fields */}
      {canEditCustomCode && onChangeCustomHead && onChangeCustomFooter && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-title text-title-md text-light-on-surface">
                Controlled Custom Head &amp; Footer Fields (Admin Gated)
              </h4>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Validated before save. Allowed in <code>&lt;head&gt;</code>: meta, link, script, style, noscript.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCodePreview((p) => !p)}
              className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-sm hover:border-light-primary"
            >
              {showCodePreview ? "Hide Rendered Preview" : "Preview Output"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-light-on-surface">
                Custom &lt;head&gt; Code
              </label>
              <textarea
                rows={4}
                value={customHead}
                onChange={(e) => onChangeCustomHead(e.target.value)}
                placeholder={'<meta name="custom-tag" content="value" />'}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-body-sm"
              />
              {!headValidation.valid && (
                <p className="font-body text-body-sm text-light-error">
                  {headValidation.errors.join(" ")}
                </p>
              )}
              {headValidation.warnings.length > 0 && (
                <p className="font-body text-body-sm text-amber-700">
                  {headValidation.warnings.join(" ")}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-light-on-surface">
                Custom Footer Code
              </label>
              <textarea
                rows={4}
                value={customFooter}
                onChange={(e) => onChangeCustomFooter(e.target.value)}
                placeholder="<!-- Optional page-specific footer script -->"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-body-sm"
              />
              {!footerValidation.valid && (
                <p className="font-body text-body-sm text-light-error">
                  {footerValidation.errors.join(" ")}
                </p>
              )}
            </div>
          </div>

          {showCodePreview && (
            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 font-mono text-label-sm text-light-on-surface-variant whitespace-pre-wrap">
              <strong>HEAD SNIPPET:</strong>
              {"\n"}
              {customHead.trim() || "(empty)"}
              {"\n\n"}
              <strong>FOOTER SNIPPET:</strong>
              {"\n"}
              {customFooter.trim() || "(empty)"}
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === "og") {
            update({
              ogImage: asset.url,
              ogImageAlt: seo.ogImageAlt || asset.altText,
            });
          } else if (pickerTarget === "twitter") {
            update({ twitterImage: asset.url });
          }
        }}
      />
    </div>
  );
}

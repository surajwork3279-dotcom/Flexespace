import type { Metadata } from "next";
import { DEFAULT_SITE_URL } from "@/lib/db/cms-seed";
import type {
  BlogPost,
  CmsPage,
  SeoMetadata,
  SiteGlobalSettings,
  TrackingSettings,
} from "@/lib/types";

export function toAbsoluteUrl(urlOrPath: string, siteUrl = DEFAULT_SITE_URL): string {
  const cleanSite = (siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  if (!urlOrPath) return `${cleanSite}/`;
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const normalized = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${cleanSite}${normalized}`;
}

export function buildRobotsString(
  seo: SeoMetadata,
  options?: { discourageSearchEngines?: boolean; isPreview?: boolean },
): string {
  if (options?.discourageSearchEngines || options?.isPreview) {
    return "noindex, nofollow";
  }
  const tokens: string[] = [
    seo.robots?.index === false ? "noindex" : "index",
    seo.robots?.follow === false ? "nofollow" : "follow",
  ];
  if (seo.robots?.noarchive) tokens.push("noarchive");
  if (seo.robots?.nosnippet) tokens.push("nosnippet");
  if (seo.robots?.maxImagePreview && seo.robots.maxImagePreview !== "standard") {
    tokens.push(`max-image-preview:${seo.robots.maxImagePreview}`);
  }
  return tokens.join(", ");
}

export function buildMetadataFromSeo(input: {
  seo: SeoMetadata;
  fallbackTitle: string;
  fallbackDescription: string;
  path: string;
  globalSettings: SiteGlobalSettings;
  tracking?: TrackingSettings;
  isPreview?: boolean;
  articleMeta?: {
    publishedTime?: string | null;
    modifiedTime?: string | null;
    authors?: string[];
    tags?: string[];
  };
}): Metadata {
  const siteUrl = (input.globalSettings.siteUrl || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
  const seo = input.seo;
  const title = seo.metaTitle?.trim() || input.fallbackTitle;
  const description =
    seo.metaDescription?.trim() ||
    input.fallbackDescription ||
    input.globalSettings.defaultMetaDescription;

  const selfCanonical =
    input.path === "/" ? `${siteUrl}/` : `${siteUrl}${input.path}`;
  const canonical =
    seo.autoCanonical !== false || !seo.canonicalUrl?.trim()
      ? selfCanonical
      : toAbsoluteUrl(seo.canonicalUrl.trim(), siteUrl);

  const ogTitle = seo.ogTitle?.trim() || title;
  const ogDescription = seo.ogDescription?.trim() || description;
  const ogImage = toAbsoluteUrl(
    seo.ogImage?.trim() ||
      input.globalSettings.defaultOgImage ||
      "/images/hero-coworking.jpg",
    siteUrl,
  );
  const ogUrl = seo.ogUrl?.trim()
    ? toAbsoluteUrl(seo.ogUrl.trim(), siteUrl)
    : canonical;
  const ogType = seo.ogType || (input.articleMeta ? "article" : "website");

  const twitterCard = seo.twitterCard || "summary_large_image";
  const twitterTitle = seo.twitterTitle?.trim() || ogTitle;
  const twitterDescription = seo.twitterDescription?.trim() || ogDescription;
  const twitterImage = toAbsoluteUrl(
    seo.twitterImage?.trim() || ogImage,
    siteUrl,
  );

  const forceNoIndex =
    Boolean(input.globalSettings.discourageSearchEngines) ||
    Boolean(input.isPreview);

  const verification: Metadata["verification"] = {};
  if (input.tracking?.googleSiteVerification?.trim()) {
    verification.google = input.tracking.googleSiteVerification.trim();
  }
  if (input.tracking?.bingSiteVerification?.trim()) {
    verification.other = {
      "msvalidate.01": input.tracking.bingSiteVerification.trim(),
    };
  }

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: forceNoIndex ? false : seo.robots?.index !== false,
      follow: forceNoIndex ? false : seo.robots?.follow !== false,
      noarchive: Boolean(seo.robots?.noarchive),
      nosnippet: Boolean(seo.robots?.nosnippet),
      googleBot: {
        index: forceNoIndex ? false : seo.robots?.index !== false,
        follow: forceNoIndex ? false : seo.robots?.follow !== false,
        "max-image-preview": seo.robots?.maxImagePreview || "large",
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: ogUrl,
      siteName: "Flexespaces",
      type: ogType === "article" ? "article" : "website",
      images: [
        {
          url: ogImage,
          alt: seo.ogImageAlt?.trim() || ogTitle,
        },
      ],
      ...(ogType === "article" && input.articleMeta
        ? {
            publishedTime: input.articleMeta.publishedTime || undefined,
            modifiedTime: input.articleMeta.modifiedTime || undefined,
            authors: input.articleMeta.authors,
            tags: input.articleMeta.tags,
          }
        : {}),
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      images: [twitterImage],
    },
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
  };
}

export function buildPageMetadata(input: {
  page: CmsPage;
  globalSettings: SiteGlobalSettings;
  tracking?: TrackingSettings;
  isPreview?: boolean;
}): Metadata {
  return buildMetadataFromSeo({
    seo: input.page.seo,
    fallbackTitle: `${input.page.title}${input.globalSettings.defaultMetaTitleSuffix || " — Flexespaces"}`,
    fallbackDescription:
      input.page.content.subtitle || input.globalSettings.defaultMetaDescription,
    path: input.page.slug,
    globalSettings: input.globalSettings,
    tracking: input.tracking,
    isPreview: input.isPreview,
  });
}

export function buildBlogMetadata(input: {
  blog: BlogPost;
  globalSettings: SiteGlobalSettings;
  tracking?: TrackingSettings;
  canonicalBasePath?: "/blogs" | "/blog";
  isPreview?: boolean;
}): Metadata {
  const path = `${input.canonicalBasePath || "/blogs"}/${input.blog.slug}`;
  const fallbackSeo: SeoMetadata = input.blog.seo || {
    metaTitle: `${input.blog.title} — Flexespaces Blog`,
    metaDescription: input.blog.excerpt,
    canonicalUrl: "",
    autoCanonical: true,
    robots: { index: true, follow: true, maxImagePreview: "large" },
    ogTitle: input.blog.title,
    ogDescription: input.blog.excerpt,
    ogImage: input.blog.image,
    ogImageAlt: input.blog.imageAlt || input.blog.title,
    ogUrl: "",
    ogType: "article",
    twitterCard: "summary_large_image",
    twitterTitle: input.blog.title,
    twitterDescription: input.blog.excerpt,
    twitterImage: input.blog.image,
  };

  return buildMetadataFromSeo({
    seo: fallbackSeo,
    fallbackTitle: `${input.blog.title} — Flexespaces Blog`,
    fallbackDescription: input.blog.excerpt,
    path,
    globalSettings: input.globalSettings,
    tracking: input.tracking,
    isPreview: input.isPreview,
    articleMeta: {
      publishedTime: input.blog.publishedAt || input.blog.date,
      modifiedTime: input.blog.updatedAt || input.blog.publishedAt || input.blog.date,
      authors: [input.blog.author],
      tags: input.blog.tags,
    },
  });
}

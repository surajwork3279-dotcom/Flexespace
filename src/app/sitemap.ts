import type { MetadataRoute } from "next";
import { DEFAULT_SITE_URL } from "@/lib/db/cms-seed";
import { getAllSettings, getBlogs, listPages } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, publishedPages, publishedBlogs] = await Promise.all([
    getAllSettings(),
    listPages({ publishedOnly: true }),
    getBlogs({ publishedOnly: true }),
  ]);

  if (settings.site_global.discourageSearchEngines) {
    return [];
  }

  const siteUrl = (settings.site_global.siteUrl || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
  const now = new Date();

  const pageEntries: MetadataRoute.Sitemap = publishedPages
    .filter((p) => p.sitemapInclude !== false && p.seo?.robots?.index !== false)
    .map((page) => {
      const parsed = Date.parse(page.updatedAt || page.publishedAt || "");
      return {
        url: page.slug === "/" ? `${siteUrl}/` : `${siteUrl}${page.slug}`,
        lastModified: Number.isNaN(parsed) ? now : new Date(parsed),
        changeFrequency: page.sitemapChangefreq || "weekly",
        priority: Number(page.sitemapPriority ?? 0.8),
      };
    });

  const blogEntries: MetadataRoute.Sitemap = publishedBlogs
    .filter((b) => b.sitemapInclude !== false && b.seo?.robots?.index !== false)
    .map((post) => {
      const parsed = Date.parse(post.updatedAt || post.publishedAt || post.date);
      return {
        url: `${siteUrl}/blogs/${post.slug}`,
        lastModified: Number.isNaN(parsed) ? now : new Date(parsed),
        changeFrequency: post.sitemapChangefreq || "monthly",
        priority: Number(post.sitemapPriority ?? 0.7),
      };
    });

  return [...pageEntries, ...blogEntries];
}

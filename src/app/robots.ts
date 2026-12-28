import type { MetadataRoute } from "next";
import { DEFAULT_SITE_URL } from "@/lib/db/cms-seed";
import { getAllSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getAllSettings();
  const siteUrl = (settings.site_global.siteUrl || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );

  // Global search-engine visibility kill switch
  if (settings.site_global.discourageSearchEngines) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
      host: siteUrl,
    };
  }

  const robotsConfig = settings.robots_txt;

  if (robotsConfig.mode === "custom" && robotsConfig.customRawText?.trim()) {
    // Parse simple custom directives into Next.js MetadataRoute.Robots groups
    const rules: Array<{
      userAgent: string;
      allow?: string[];
      disallow?: string[];
    }> = [];
    let current: {
      userAgent: string;
      allow: string[];
      disallow: string[];
    } | null = null;

    for (const rawLine of robotsConfig.customRawText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const directive = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim();

      if (directive === "user-agent") {
        if (current) rules.push(current);
        current = { userAgent: val || "*", allow: [], disallow: [] };
      } else if (directive === "allow" && current) {
        current.allow.push(val);
      } else if (directive === "disallow" && current) {
        current.disallow.push(val);
      }
    }
    if (current) rules.push(current);

    if (rules.length > 0) {
      return {
        rules,
        sitemap: robotsConfig.includeSitemap
          ? `${siteUrl}/sitemap.xml`
          : undefined,
        host: siteUrl,
      };
    }
  }

  const enabledRules = (robotsConfig.rules || [])
    .filter((r) => r.enabled)
    .map((r) => ({
      userAgent: r.userAgent,
      allow: r.allow.length > 0 ? r.allow : undefined,
      disallow: r.disallow.length > 0 ? r.disallow : undefined,
    }));

  return {
    rules:
      enabledRules.length > 0
        ? enabledRules
        : [
            {
              userAgent: "*",
              allow: "/",
              disallow: ["/admin", "/admin/", "/api/"],
            },
          ],
    sitemap: robotsConfig.includeSitemap ? `${siteUrl}/sitemap.xml` : undefined,
    host: siteUrl,
  };
}

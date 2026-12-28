import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildAutoFaqSchema } from "@/lib/seo/schema-validator";
import { getAllSettings, getPageBySlug } from "@/lib/store";
import type { CmsPage, FaqItem, PageSchemaEntity } from "@/lib/types";

export async function generateCmsRouteMetadata(
  slug: string,
  fallback: { title: string; description: string },
): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug(slug),
    getAllSettings(),
  ]);
  if (page) {
    return buildPageMetadata({
      page,
      globalSettings: settings.site_global,
      tracking: settings.tracking,
    });
  }
  return {
    title: fallback.title,
    description: fallback.description,
  };
}

export function resolvePageSchemas(
  page: CmsPage | null,
  globalFaqs: FaqItem[] = [],
  includeGlobalFaqs = false,
): PageSchemaEntity[] {
  const base = page?.schemas ? [...page.schemas] : [];
  const faqItems: FaqItem[] = [];

  if (includeGlobalFaqs && globalFaqs.length > 0) {
    faqItems.push(...globalFaqs);
  }
  for (const s of page?.content?.sections || []) {
    if (s.visible !== false && s.type === "faq" && s.emitFaqSchema) {
      faqItems.push(...(s.useGlobal ? globalFaqs : s.items));
    }
  }

  const autoFaq = buildAutoFaqSchema(faqItems, base);
  return autoFaq ? [...base, autoFaq] : base;
}

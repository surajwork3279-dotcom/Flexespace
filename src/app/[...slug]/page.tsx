import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBuilderRenderer } from "@/components/sections/PageBuilderRenderer";
import { CustomCodeInjector } from "@/components/seo/CustomCodeInjector";
import { JsonLdRenderer } from "@/components/seo/JsonLdRenderer";
import { getCurrentUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildAutoFaqSchema } from "@/lib/seo/schema-validator";
import { getAllSettings, getPageBySlug } from "@/lib/store";
import type { FaqItem, PageSchemaEntity } from "@/lib/types";

export const dynamic = "force-dynamic";

interface CatchAllPageProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string }>;
}

async function resolveCmsPage(slugSegments: string[], previewParam?: string) {
  const pathSlug = `/${slugSegments.join("/")}`;
  const wantsPreview = previewParam === "1" || previewParam === "true";
  const currentUser = wantsPreview ? await getCurrentUser() : null;
  const allowDraft = Boolean(currentUser);

  const page = await getPageBySlug(pathSlug, { publishedOnly: !allowDraft });
  return { page, isPreview: allowDraft && page?.status !== "published" };
}

export async function generateMetadata({
  params,
  searchParams,
}: CatchAllPageProps): Promise<Metadata> {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);
  const { page, isPreview } = await resolveCmsPage(slug, sp.preview);
  if (!page) {
    return {
      title: "Page Not Found — Flexespaces",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata({
    page,
    globalSettings: settings.site_global,
    tracking: settings.tracking,
    isPreview,
  });
}

export default async function DynamicCmsPage({
  params,
  searchParams,
}: CatchAllPageProps) {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);
  const { page, isPreview } = await resolveCmsPage(slug, sp.preview);

  if (!page) {
    notFound();
  }

  // Collect any FAQ items marked emitFaqSchema
  const faqItemsForSchema: FaqItem[] = [];
  for (const section of page.content.sections || []) {
    if (
      section.visible !== false &&
      section.type === "faq" &&
      section.emitFaqSchema
    ) {
      const items = section.useGlobal ? settings.global_faqs : section.items;
      faqItemsForSchema.push(...items);
    }
  }

  const autoFaqSchema = buildAutoFaqSchema(faqItemsForSchema, page.schemas);
  const allSchemas: PageSchemaEntity[] = autoFaqSchema
    ? [...page.schemas, autoFaqSchema]
    : page.schemas;

  const hasBanner = (page.content.sections || []).some(
    (s) => s.visible !== false && s.type === "banner",
  );

  return (
    <main id="top" className="flex-1">
      <JsonLdRenderer entities={allSchemas} />
      <CustomCodeInjector customHead={page.customHead} slot="head" />

      {isPreview && (
        <div className="bg-light-primary text-light-on-primary px-5 py-2.5 text-center font-label text-label-md">
          Preview Mode — This page is currently{" "}
          <span className="uppercase font-mono">{page.status}</span> and not
          visible to public visitors (noindex enabled).
        </div>
      )}

      {!hasBanner && (
        <section className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col items-start gap-4">
            {page.content.heroEyebrow && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                {page.content.heroEyebrow}
              </span>
            )}
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {page.content.h1 || page.title}
            </h1>
            {page.content.subtitle && (
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty">
                {page.content.subtitle}
              </p>
            )}
          </div>
        </section>
      )}

      <PageBuilderRenderer
        sections={page.content.sections || []}
        globalTestimonials={settings.global_testimonials}
        globalFaqs={settings.global_faqs}
      />

      <CustomCodeInjector customFooter={page.customFooter} slot="footer" />
    </main>
  );
}

import type { Metadata } from "next";
import { BlogsCatalogClient } from "@/components/BlogsCatalogClient";
import { PageBuilderRenderer } from "@/components/sections/PageBuilderRenderer";
import { CustomCodeInjector } from "@/components/seo/CustomCodeInjector";
import { JsonLdRenderer } from "@/components/seo/JsonLdRenderer";
import {
  generateCmsRouteMetadata,
  resolvePageSchemas,
} from "@/lib/seo/page-loader";
import { getAllSettings, getBlogs, getPageBySlug } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsRouteMetadata("/blogs", {
    title:
      "Blog — Flexespaces Journal | Coworking & Coliving Insights in Gurugram",
    description:
      "Guides, workplace benchmarks, and Gurugram commercial real estate insights covering flexible desks, turnkey managed offices, and corporate coliving.",
  });
}

export default async function BlogIndexPage() {
  const [posts, cmsPage, settings] = await Promise.all([
    getBlogs({ publishedOnly: true }),
    getPageBySlug("/blogs"),
    getAllSettings(),
  ]);

  const schemas = resolvePageSchemas(cmsPage, settings.global_faqs);

  return (
    <main id="top" className="flex-1">
      <JsonLdRenderer entities={schemas} />
      <CustomCodeInjector customHead={cmsPage?.customHead} slot="head" />

      {/* 1. Blog Hero Header */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <div className="lg:col-span-8 flex flex-col items-start gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              {cmsPage?.content.heroEyebrow ||
                "Flexespaces Journal · Workspace & Stay Insights"}
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {cmsPage?.content.h1 ||
                "Insights on Coworking, Managed Offices & Coliving."}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl">
              {cmsPage?.content.subtitle ||
                "Practical playbooks for corporates, startups, SMEs, and HR leaders evaluating offices and team residences across Gurugram."}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
            <div className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  {posts.length}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Published Articles
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  3 Hubs
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Gurugram Coverage
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Blog Thumbnails Grid */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
          <BlogsCatalogClient posts={posts} />
        </div>
      </section>

      {(cmsPage?.content.sections?.length ?? 0) > 0 && (
        <PageBuilderRenderer
          sections={cmsPage!.content.sections}
          globalTestimonials={settings.global_testimonials}
          globalFaqs={settings.global_faqs}
        />
      )}

      {/* 3. Bottom CTA Band */}
      <section
        id="contact"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Talk to Our Advisory Desk
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
              Planning Your Next Gurugram Office or Corporate Stay?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Schedule a guided tour across Sector 32, Udyog Vihar, or
              Flexespaces Residences with zero obligation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Request a Callback / Book a Tour</span>
            </a>
          </div>
        </div>
      </section>

      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

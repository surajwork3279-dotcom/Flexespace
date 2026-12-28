import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { PageBuilderRenderer } from "@/components/sections/PageBuilderRenderer";
import { CustomCodeInjector } from "@/components/seo/CustomCodeInjector";
import { JsonLdRenderer } from "@/components/seo/JsonLdRenderer";
import {
  generateCmsRouteMetadata,
  resolvePageSchemas,
} from "@/lib/seo/page-loader";
import { getAllSettings, getPageBySlug, getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const property = await getPropertyById("sector-32");
  return generateCmsRouteMetadata("/coworking/sector-32", {
    title: property
      ? `${property.name} | Gurugram Coworking & Managed Offices`
      : "Flexespaces — Sector 32",
    description: property?.overview || "",
  });
}

export default async function Sector32Page() {
  const [property, cmsPage, settings] = await Promise.all([
    getPropertyById("sector-32"),
    getPageBySlug("/coworking/sector-32"),
    getAllSettings(),
  ]);
  if (!property) notFound();

  const schemas = resolvePageSchemas(cmsPage, settings.global_faqs);

  return (
    <>
      <JsonLdRenderer entities={schemas} />
      <CustomCodeInjector customHead={cmsPage?.customHead} slot="head" />
      {cmsPage?.content.renderMode === "builder" &&
      (cmsPage.content.sections?.length ?? 0) > 0 ? (
        <main id="top" className="flex-1">
          <PageBuilderRenderer
            sections={cmsPage.content.sections}
            globalTestimonials={settings.global_testimonials}
            globalFaqs={settings.global_faqs}
          />
        </main>
      ) : (
        <>
          <PropertyDetailView property={property} />
          {(cmsPage?.content.sections?.length ?? 0) > 0 && (
            <PageBuilderRenderer
              sections={cmsPage!.content.sections}
              globalTestimonials={settings.global_testimonials}
              globalFaqs={settings.global_faqs}
            />
          )}
        </>
      )}
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </>
  );
}

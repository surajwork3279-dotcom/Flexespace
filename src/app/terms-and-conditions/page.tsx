import type { Metadata } from "next";
import Link from "next/link";
import { PageBuilderRenderer } from "@/components/sections/PageBuilderRenderer";
import { CustomCodeInjector } from "@/components/seo/CustomCodeInjector";
import { JsonLdRenderer } from "@/components/seo/JsonLdRenderer";
import {
  generateCmsRouteMetadata,
  resolvePageSchemas,
} from "@/lib/seo/page-loader";
import { getAllSettings, getPageBySlug } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsRouteMetadata("/terms-and-conditions", {
    title: "Terms & Conditions — Flexespaces",
    description:
      "Website terms of use, workspace and coliving booking terms, and governing law for Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd).",
  });
}

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By accessing or using the Flexespaces website (https://flexespaces.com), you agree to comply with these Terms & Conditions. Flexespaces is operated as a Flexettle Initiative by Gangaur Realtech and Relocations Pvt Ltd in Gurugram, Haryana, India.",
    ],
  },
  {
    title: "2. Workspace & Coliving Information",
    body: [
      "All seat capacities, floorplate ranges (2,000–4,000 sq. ft.), starting seat rates, monthly coliving tariffs, and photographs presented on this website are provided for general informational purposes and remain subject to real-time availability.",
      "Final pricing, service-level agreements, security deposits, lock-in periods, and GST billing terms are governed exclusively by the written membership, managed office, or corporate accommodation agreement executed between your organization and Gangaur Realtech and Relocations Pvt Ltd.",
    ],
  },
  {
    title: "3. Tour Bookings & Video Consultations",
    body: [
      "Submitting a 15-minute video call slot or WhatsApp tour request registers your scheduling preference and does not by itself constitute a binding seat or room reservation until confirmed in writing by our Gurugram workspace desk.",
    ],
  },
  {
    title: "4. Intellectual Property",
    body: [
      "All brand names (Flexespaces, Flexettle, Flexewealth), copy, editorial articles, photography, and interface designs published on this site are the property of Gangaur Realtech and Relocations Pvt Ltd or its licensors and may not be reproduced commercially without prior written consent.",
    ],
  },
  {
    title: "5. Limitation of Liability",
    body: [
      "While we take care to keep property specifications, pricing indicators, and availability up to date, Flexespaces provides this website on an “as is” basis and disclaims liability for indirect or consequential losses arising from reliance on indicative website content.",
    ],
  },
  {
    title: "6. Governing Law & Jurisdiction",
    body: [
      "These Terms & Conditions are governed by the laws of India. Any disputes arising from use of this website shall be subject to the exclusive jurisdiction of the competent courts in Gurugram, Haryana.",
      "Registered Office: 505, 5th Floor, Eros City Square, Sector 49, Rosewood City, Gurugram, Haryana, India 122018.",
    ],
  },
];

export default async function TermsAndConditionsPage() {
  const [cmsPage, settings] = await Promise.all([
    getPageBySlug("/terms-and-conditions"),
    getAllSettings(),
  ]);
  const schemas = resolvePageSchemas(cmsPage, settings.global_faqs);

  return (
    <main id="top" className="flex-1">
      <JsonLdRenderer entities={schemas} />
      <CustomCodeInjector customHead={cmsPage?.customHead} slot="head" />
      {/* Header Band */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col items-start gap-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
            Legal &amp; Compliance
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Terms &amp; Conditions
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty">
            Please review the terms governing access to the Flexespaces website,
            tour scheduling, and indicative coworking and coliving offerings in
            Gurugram.
          </p>
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            LAST UPDATED · 13 DEC 2026
          </span>
        </div>
      </section>

      {/* Terms Cards Body */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-6">
          <div className="max-w-4xl flex flex-col gap-6">
            {TERMS_SECTIONS.map((section) => (
              <article
                key={section.title}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-6 md:p-8 flex flex-col gap-3"
              >
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {section.title}
                </h2>
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="font-body text-body-md text-light-on-surface-variant text-pretty"
                  >
                    {paragraph}
                  </p>
                ))}
              </article>
            ))}

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Return to Flexespaces Home</span>
              </Link>
              <Link
                href="/privacy-policy"
                className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change"
              >
                <span>Read Privacy Policy</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      {(cmsPage?.content.sections?.length ?? 0) > 0 && (
        <PageBuilderRenderer
          sections={cmsPage!.content.sections}
          globalTestimonials={settings.global_testimonials}
          globalFaqs={settings.global_faqs}
        />
      )}
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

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
  return generateCmsRouteMetadata("/privacy-policy", {
    title: "Privacy Policy — Flexespaces",
    description:
      "How Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd) collects, uses, and protects your business and contact information.",
  });
}

const POLICY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "When you request a coworking tour, enquire about corporate coliving rooms or private floors, or schedule a 15-minute video call through Flexespaces, we collect only the details you voluntarily provide—such as your name, corporate email address, phone number, team size, and preferred Gurugram location.",
      "We may also collect standard technical server logs (such as browser type, referring URL, and pages visited) to keep our website fast, reliable, and secure.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "We use your contact and workspace requirement details solely to respond to your enquiries, prepare tailored workspace or residential proposals, schedule property walkthroughs or video consultations, and coordinate service agreements.",
      "We never sell, rent, or trade your personal or corporate contact data to unrelated third-party data brokers.",
    ],
  },
  {
    title: "3. Ecosystem Coordination (Flexettle & Flexewealth)",
    body: [
      "Flexespaces is part of the Flexettle real estate ecosystem operated by Gangaur Realtech and Relocations Pvt Ltd. Where your enquiry involves corporate real estate advisory (Flexettle) or property portfolio management (Flexewealth), we may share your inquiry internally with the relevant specialist desk so you receive seamless support.",
    ],
  },
  {
    title: "4. Data Security & Retention",
    body: [
      "We apply reasonable administrative, technical, and physical safeguards to protect submitted information against unauthorized access, disclosure, or misuse. We retain business enquiry records only for as long as needed to fulfill your request, manage active client relationships, or comply with Indian statutory and tax requirements.",
    ],
  },
  {
    title: "5. Cookies & Third-Party Links",
    body: [
      "Our public website avoids intrusive third-party ad trackers. Clicking external links—including WhatsApp, social media profiles, or sister ecosystem portals—will direct you to services governed by their respective privacy policies.",
    ],
  },
  {
    title: "6. Your Rights & Contact Details",
    body: [
      "You may request access to, correction of, or deletion of your contact details at any time by reaching our Gurugram office desk via our website consultation booking or WhatsApp desk, or by writing to Gangaur Realtech and Relocations Pvt Ltd, 1st Floor, Plot No 44, Sector 44, near HUDA City Centre, Gurugram, Haryana, India 122003.",
    ],
  },
];

export default async function PrivacyPolicyPage() {
  const [cmsPage, settings] = await Promise.all([
    getPageBySlug("/privacy-policy"),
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
            Privacy Policy
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty">
            This Privacy Policy explains how Flexespaces (A Flexettle Initiative
            · Gangaur Realtech and Relocations Pvt Ltd) handles information
            shared through our website, tour requests, and corporate enquiries.
          </p>
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            LAST UPDATED · 13 DEC 2026
          </span>
        </div>
      </section>

      {/* Policy Cards Body */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-6">
          <div className="max-w-4xl flex flex-col gap-6">
            {POLICY_SECTIONS.map((section) => (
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
                href="/terms-and-conditions"
                className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change"
              >
                <span>Read Terms &amp; Conditions</span>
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

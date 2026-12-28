import type { Metadata } from "next";
import { FounderCallBooking } from "@/components/FounderCallBooking";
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
  return generateCmsRouteMetadata("/about", {
    title: "Flexespaces — About Us & Founder's Note",
    description:
      "Meet Suraj Sharma, Founder & Managing Director of Flexespaces, explore our vision and mission, discover our Corporate Real Estate Advisory (Flexettle) and Portfolio Management (Flexewealth) verticals, and book a 15-minute morning video call.",
  });
}

export default async function AboutPage() {
  const [cmsPage, settings] = await Promise.all([
    getPageBySlug("/about"),
    getAllSettings(),
  ]);
  const schemas = resolvePageSchemas(cmsPage, settings.global_faqs);

  if (
    cmsPage?.content.renderMode === "builder" &&
    (cmsPage.content.sections?.length ?? 0) > 0
  ) {
    return (
      <main id="top" className="flex-1">
        <JsonLdRenderer entities={schemas} />
        <CustomCodeInjector customHead={cmsPage.customHead} slot="head" />
        <PageBuilderRenderer
          sections={cmsPage.content.sections}
          globalTestimonials={settings.global_testimonials}
          globalFaqs={settings.global_faqs}
        />
        <CustomCodeInjector customFooter={cmsPage.customFooter} slot="footer" />
      </main>
    );
  }

  return (
    <main id="top" className="flex-1">
      <JsonLdRenderer entities={schemas} />
      <CustomCodeInjector customHead={cmsPage?.customHead} slot="head" />
      {/* 1. Founder Portrait & Message */}
      <section
        id="founder"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Founder Photo */}
          <div className="lg:col-span-5">
            <div className="border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
              <img
                src="/images/founder-portrait.jpg"
                alt="Suraj Sharma, Founder & Managing Director of Flexespaces in Gurugram"
                width={800}
                height={730}
                fetchPriority="high"
                decoding="async"
                className="w-full h-96 md:h-[440px] object-cover object-top block"
              />
              <div className="px-6 py-4 bg-light-surface border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">
                    Suraj Sharma
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Founder &amp; Managing Director
                  </span>
                </div>
                <span className="font-mono text-label-sm uppercase tracking-wider text-light-primary">
                  FLEXESPACES · FLEXETTLE
                </span>
              </div>
            </div>
          </div>

          {/* Right: Message from the Founder */}
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              About Us · A Note From Our Founder
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Built to Take Real Estate Friction Off Your Plate.
            </h1>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 w-full">
              <span
                className="material-symbols-outlined text-[24px] text-light-primary"
                aria-hidden="true"
              >
                format_quote
              </span>
              <p className="font-body text-body-lg text-light-on-surface text-pretty">
                “When companies grow in Gurugram, real estate shouldn&apos;t
                slow them down. Heavy security deposits, multi-month interior
                fit-outs, and unpredictable hotel bills pull leadership
                attention away from building the business.”
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                We created Flexespaces—alongside our corporate advisory and
                portfolio management verticals—to give startups, MSMEs, SMEs,
                and enterprises one accountable partner for workspaces,
                residential stays, and long-term real estate strategy. Every
                desk, cabin, managed floor, and coliving suite is built so your
                team can walk in and operate from Day 1.
              </p>
              <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">
                    Suraj Sharma
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Founder &amp; Managing Director · Flexespaces, Gurugram
                  </span>
                </div>
                <a
                  href="#book-call"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>Book a 15-Min Video Call</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Flexespaces Vision & Mission */}
      <section
        id="vision-mission"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Purpose &amp; Direction
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Our Vision &amp; Mission
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Vision Card */}
            <article className="bg-light-surface border border-light-outline-variant rounded-lg p-6 md:p-8 flex flex-col gap-4 h-full">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    visibility
                  </span>
                </div>
                <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                  Our Vision
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                One Trusted Ecosystem for Work &amp; Stay
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                To be Gurugram&apos;s most dependable real estate ecosystem for
                flexible workspaces and curated residential stays—enabling
                businesses to scale smoothly from a 2-seat desk to a 4,000 sq.
                ft. headquarters without CapEx friction.
              </p>
            </article>

            {/* Mission Card */}
            <article className="bg-light-surface border border-light-outline-variant rounded-lg p-6 md:p-8 flex flex-col gap-4 h-full">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    flag
                  </span>
                </div>
                <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                  Our Mission
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Day-One Readiness with Institutional Precision
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Deliver move-in ready coworking hubs and hotel-grade coliving
                residences backed by 99.9% power and fiber uptime, transparent
                monthly billing, and hands-on facility management for every team
                size.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. Our 2 Other Verticals: Flexettle & Flexewealth */}
      <section
        id="ecosystem"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Beyond Coworking &amp; Coliving
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Our 2 Other Real Estate Verticals
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Flexespaces operates alongside two specialized sister
              verticals—supporting enterprise real estate transactions and
              end-to-end asset management.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Vertical 1: Flexettle — Corporate Real Estate Advisory */}
            <article className="bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary rounded-lg p-6 md:p-8 flex flex-col justify-between gap-6 h-full transition-colors duration-state-change">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      domain
                    </span>
                  </div>
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    Corporate Real Estate Advisory
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Flexettle
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Strategic commercial real estate advisory for corporates,
                    MNCs, and high-growth enterprises—handling tenant
                    representation, lease negotiations, expansion planning, and
                    build-to-suit headquarters across NCR.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Tenant Representation
                  </span>
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Lease Advisory
                  </span>
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Build-to-Suit HQ
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  flexettle.com
                </span>
                <a
                  href="https://flexettle.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-5 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span>Visit Flexettle</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                </a>
              </div>
            </article>

            {/* Vertical 2: Flexewealth — Portfolio Real Estate Management */}
            <article className="bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary rounded-lg p-6 md:p-8 flex flex-col justify-between gap-6 h-full transition-colors duration-state-change">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      account_balance
                    </span>
                  </div>
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    Portfolio Management
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Flexewealth
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    End-to-end portfolio real estate management for landlords,
                    family offices, and institutional property
                    owners—maximizing occupancy, yield, tenant retention, and
                    day-to-day asset governance.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Asset Governance
                  </span>
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Yield Optimization
                  </span>
                  <span className="inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                    Tenant Operations
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  flexewealth.com
                </span>
                <a
                  href="https://flexewealth.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-5 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span>Visit Flexewealth</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                </a>
              </div>
            </article>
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

      {/* 4. Bottom CTA: Book a 15-Minute Video Call with the Founder (9:00–10:00 AM Slots) */}
      <section
        id="book-call"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div
          id="contact"
          className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg"
        >
          <FounderCallBooking />
        </div>
      </section>
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

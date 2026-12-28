import type { Metadata } from "next";
import Link from "next/link";
import { ReadMoreCard } from "@/components/ReadMoreCard";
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
  return generateCmsRouteMetadata("/coliving", {
    title: "Flexespaces — Coliving Residences in Gurugram",
    description:
      "Located in a peaceful residential neighborhood separate from our coworking hubs, Flexespaces Residences delivers hotel-grade monthly stays, private floors, and full corporate guest houses—without rigid leases or unpredictable hotel tariffs.",
  });
}

export default async function ColivingPage() {
  const [residences, cmsPage, settings] = await Promise.all([
    getPropertyById("residences"),
    getPageBySlug("/coliving"),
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
      {/* 1. Coliving Pillar Hero */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              Coliving Pillar · Separate Residential Property, Gurugram
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              What Coliving Means at Flexespaces.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl">
              Located in a peaceful residential neighborhood separate from our
              coworking hubs, Flexespaces Residences delivers hotel-grade
              monthly stays, private floors, and full corporate guest
              houses—without rigid leases or unpredictable hotel tariffs.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
            <div className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  1
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Dedicated Residence
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  2–30
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Rooms &amp; Floors
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  540
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Sq. Yd. Guest House
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center lg:justify-end gap-3 w-full">
              <a
                href="#stay-formats"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Explore Stay Formats</span>
              </a>
              <a
                href="#coliving-property"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View Our Property</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Stay Formats Explained: Flex Rooms, Private Floors & Guest Houses (with Read More) */}
      <section
        id="stay-formats"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Our Coliving Formats
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Flex Rooms, Private Floors &amp; Guest Houses Explained
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Understand what we mean by each residential format—room counts,
              who it fits best, and how teams stay together comfortably.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <ReadMoreCard
              id="details-flex-rooms"
              icon="bed"
              badge="2–6 Rooms"
              eyebrow="Individual & Short Stays · ₹1,05,000 / Month"
              title="Flex Rooms"
              summary="Fully furnished, private suites leased on flexible monthly terms for visiting founders, consultants, and small project teams."
              detailHeading="What this means for your team:"
              detailBody="Reserve 2 to 6 rooms on a fixed monthly rate—with daily housekeeping, work-ready desks, and fast fiber Wi-Fi included, avoiding surge hotel pricing."
              bestFor={["Startups", "Visiting Founders"]}
            />

            <ReadMoreCard
              id="details-private-floor"
              icon="apartment"
              badge="3–30 Rooms"
              eyebrow="Team Batches · ₹1,05,000 / Month"
              title="Complete Private Floor"
              summary="An entire residential floor reserved exclusively for your relocating staff, onboarding cohorts, or training batches."
              detailHeading="What this means for your team:"
              detailBody="Your group gets a dedicated keycard-secured floor with 3 to 30 rooms, a shared residential lounge, and consolidated corporate GST billing—keeping teams together in a safe, consistent environment."
              bestFor={["SMEs", "Corporates"]}
            />

            <ReadMoreCard
              id="details-guest-house"
              icon="home_work"
              badge="160–540 sq. yards"
              eyebrow="Full-Building Stays · Available on Request"
              title="Guest House"
              summary="Exclusive, full-building corporate guest houses tailored for MNC leadership, visiting expats, and enterprise delegations."
              detailHeading="What this means for your team:"
              detailBody="Instead of leasing and staffing a standalone bungalow, Flexespaces manages the entire 160–540 sq. yard property—complete with dedicated caretaker staff, custom dining, 24/7 security, and one predictable monthly agreement."
              bestFor={["Corporates", "MNC Leadership"]}
            />
          </div>
        </div>
      </section>

      {/* 3. Property Brief Section: Flexespaces Residences, Gurugram */}
      <section
        id="coliving-property"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
            <img
              src={
                residences?.images[0]?.url || "/images/coliving-residence.jpg"
              }
              alt={
                residences?.images[0]?.alt ||
                "Flexespaces Residences sunlit modern residential coliving suite in Gurugram"
              }
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
              className="w-full h-72 md:h-80 object-cover block"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Residential Property · Separate from Coworking
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                From ₹1,05,000 / Month
              </span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {residences?.name || "Flexespaces Residences — Gurugram"}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {residences?.overview ||
                "A quiet, dedicated residential property separate from our Sector 32 and Udyog Vihar coworking hubs—offering individual Flex Rooms, 3–30 room Private Floors, and full-building Corporate Guest Houses."}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                2–6 Flex Rooms
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                3–30 Room Floors
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                160–540 sq. yd. Guest House
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/coliving/sushant-lok-phase1"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View Coliving Property</span>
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

      {/* 4. Coliving-Only Services Offered by Flexespaces */}
      <section
        id="coliving-services"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Coliving Services
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Everything Included in Our Coliving Stays
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Every room, private floor, and guest house includes hotel-grade
              hospitality and corporate billing—managed end-to-end by our
              residential team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  cleaning_services
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Daily Housekeeping &amp; Linen
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Hotel-grade room sanitization, fresh linen changes, and
                on-demand laundry support for effortless monthly stays.
              </p>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  wifi
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                High-Speed Wi-Fi &amp; Work Desks
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Dedicated ergonomic study/work desks and reliable high-speed
                fiber Wi-Fi in every suite for seamless remote calls.
              </p>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  restaurant
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Curated Dining &amp; Pantry
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Freshly prepared breakfast and meal plans alongside shared
                residential kitchenettes stocked for visiting teams.
              </p>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  fingerprint
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                24/7 Security &amp; Caretaker
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Round-the-clock staffed caretaker desk, biometric floor access,
                and CCTV monitoring for complete peace of mind.
              </p>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  bolt
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                100% Power Backup &amp; AC
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Uninterrupted DG power backup, climate control, and hot
                water—all utilities bundled with zero surprise bills.
              </p>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  receipt_long
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Consolidated GST Billing
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Single corporate GST invoice for HR and finance
                teams—eliminating fragmented hotel reimbursements.
              </p>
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

      {/* 5. Bottom CTA Band */}
      <section
        id="contact"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Book a Coliving Stay or Tour
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
              Reserve Flex Rooms, a Private Floor, or a Corporate Guest House.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Share your headcount and stay dates, and our residential team will
              arrange a property walkthrough or custom corporate quote.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+enquire+about+coliving+in+Gurugram%21"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Schedule a Residence Tour</span>
            </a>
          </div>
        </div>
      </section>
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

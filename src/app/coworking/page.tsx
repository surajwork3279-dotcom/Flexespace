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
  return generateCmsRouteMetadata("/coworking", {
    title: "Flexespaces — Coworking Spaces in Gurugram",
    description:
      "Backed by the Flexettle real estate ecosystem, our coworking hubs in Sector 32 & Udyog Vihar eliminate fit-out CapEx and rigid leases—giving startups, MSMEs, SMEs, and corporates move-in ready desks, private cabins, and managed offices from Day 1.",
  });
}

export default async function CoworkingPage() {
  const [sector32, udyogVihar, cmsPage, settings] = await Promise.all([
    getPropertyById("sector-32"),
    getPropertyById("udyog-vihar"),
    getPageBySlug("/coworking"),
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
      {/* 1. Coworking Pillar Hero */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              Coworking Pillar · Sector 32 &amp; Udyog Vihar, Gurugram
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              What Coworking Means at Flexespaces.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl">
              Backed by the Flexettle real estate ecosystem, our coworking hubs
              eliminate fit-out CapEx and rigid leases—giving startups, MSMEs,
              SMEs, and corporates move-in ready desks, private cabins, and
              managed offices from Day 1.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
            <div className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  2
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Gurugram Hubs
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  2–250+
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Flexible Seats
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  4,000
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Sq. Ft. Managed
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center lg:justify-end gap-3 w-full">
              <a
                href="#workspace-types"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Explore Workspace Types</span>
              </a>
              <a
                href="#property-sector-32"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View Our 2 Locations</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Workspace Types Explained: Flexible Workspaces & Dedicated Offices (with Read More) */}
      <section
        id="workspace-types"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Our Coworking Formats
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Flexible Workspaces &amp; Dedicated Offices Explained
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Understand what we mean by each workspace format—seat counts, who
              it fits best, and how your team scales without friction.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <ReadMoreCard
              id="details-flex-desks"
              icon="desk"
              badge="2–20 Seats"
              eyebrow="Flexible Workspaces · ₹5,500–₹6,500 / Seat"
              title="Flexible Desks"
              summary="Ergonomic desks in an open, collaborative workspace zone. Ideal when you want plug-and-play seats without committing to a closed room."
              detailHeading="What this means for your team:"
              detailBody="You pay strictly per active seat on flexible monthly terms. Scale from 2 desks to 20 as new hires join, with full access to dual-ISP fiber, printing, breakout lounges, and bookable meeting rooms—zero deposit lock-ins or fit-out delays."
              bestFor={["Startups", "MSMEs"]}
            />

            <ReadMoreCard
              id="details-private-cabins"
              icon="meeting_room"
              badge="4–250+ Seats"
              eyebrow="Flexible Workspaces · ₹5,500–₹6,500 / Seat"
              title="Private Cabins"
              summary="Lockable, glass-partitioned office suites reserved exclusively for your company, combining acoustic privacy with shared hub amenities."
              detailHeading="What this means for your team:"
              detailBody="Your team gets a dedicated, secure keycard/biometric suite—from compact 4-seat rooms up to 250+ seat department wings. You keep confidential calls inside your own walls while sharing reception, pantry, and AV boardrooms on demand."
              bestFor={["SMEs", "Corporates", "Startups"]}
            />

            <ReadMoreCard
              id="details-dedicated-offices"
              icon="domain"
              badge="2,000–4,000 sq. ft."
              eyebrow="Managed Spaces · Price on Request"
              title="Dedicated Offices"
              summary="Custom-built, full-floor headquarters tailored to your brand, security compliance, and seating layout—managed end-to-end by Flexespaces."
              detailHeading="What this means for your team:"
              detailBody="Unlike standard coworking, Managed Spaces give you an independent reception, custom interior branding, dedicated VLAN IT infrastructure, and private executive rooms—with zero CapEx and SLA-backed facility operations under one consolidated monthly invoice."
              bestFor={["Corporates", "Large SMEs"]}
            />
          </div>
        </div>
      </section>

      {/* 3. Property 1 Brief Section: Sector 32, Gurugram */}
      <section
        id="property-sector-32"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
            <img
              src={sector32?.images[0]?.url || "/images/sector44-main.jpg"}
              alt={
                sector32?.images[0]?.alt ||
                "Flexespaces Sector 32 Gurugram coworking hub near Rajiv Chowk & HUDA Metro"
              }
              width={1344}
              height={756}
              loading="lazy"
              decoding="async"
              className="w-full h-72 md:h-80 object-cover block"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Coworking Location 01 · Institutional Area, Sector 32
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                From ₹5,500 / Seat
              </span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {sector32?.name || "Flexespaces — Sector 32"}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {sector32?.overview ||
                "Situated in the heart of Gurugram's prime institutional and corporate hub, Flexespaces Sector 32 offers a sleek, enterprise-ready workspace just minutes from the Yellow Line Metro and NH-48. Designed for corporates, consulting firms, and scaling startups that value prestige and connectivity."}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                250+ Seats
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                15+ Private Cabins
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md">
                5 Mins to HUDA Metro
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                2,000–4,000 sq. ft. Managed
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/coworking/sector-32"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View Sector 32 Property</span>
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

      {/* 4. Property 2 Brief Section: Udyog Vihar, Gurugram */}
      <section
        id="property-udyog-vihar"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4 order-2 lg:order-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Coworking Location 02 · Corporate Corridor
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                Up to 4,000 sq. ft.
              </span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {udyogVihar?.name || "Flexespaces — Udyog Vihar, Gurugram"}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {udyogVihar?.overview ||
                "Positioned in Gurugram's prime enterprise district just minutes from Cyber City and the Delhi border, Flexespaces Udyog Vihar is built for corporates, MNCs, and scaling SMEs requiring large private cabins and custom-built 2,000–4,000 sq. ft. managed office floors."}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                Up to 250+ Seat Cabins
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                5+ Private Cabins
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-md tabular-nums">
                2,000–4,000 sq. ft. Managed
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-md">
                5 Mins to Cyber City
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/coworking/udyog-vihar"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View Udyog Vihar Property</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface order-1 lg:order-2">
            <img
              src={udyogVihar?.images[0]?.url || "/images/hub-udyog-vihar.jpg"}
              alt={
                udyogVihar?.images[0]?.alt ||
                "Flexespaces Udyog Vihar Gurugram corporate coworking and managed office floor"
              }
              width={1344}
              height={756}
              loading="lazy"
              decoding="async"
              className="w-full h-72 md:h-80 object-cover block"
            />
          </div>
        </div>
      </section>

      {/* 5. Coworking-Only Services Offered by Flexespaces */}
      <section
        id="coworking-services"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Coworking Services
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Everything Included in Our Coworking Spaces
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Every seat, cabin, and managed floor comes with enterprise-grade
              infrastructure and on-site hospitality—covered under one
              predictable monthly invoice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  wifi
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Dual-ISP Enterprise Fiber &amp; VLAN
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Redundant high-speed internet with 99.9% uptime, dedicated LAN
                ports, and isolated VLANs for managed enterprise suites.
              </p>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  meeting_room
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                AV Boardrooms &amp; Meeting Suites
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Client-ready conference rooms equipped with 4K displays,
                acoustic insulation, and video conferencing—bookable via monthly
                credits.
              </p>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  fingerprint
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                24/7 Biometric Access &amp; CCTV
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Round-the-clock smart access control, staffed security desks,
                and visitor logging so your team can work across global time
                zones.
              </p>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  bolt
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                100% Power Backup &amp; HVAC
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Uninterrupted DG power backup and central climate control—no
                outages, no utility billing headaches, and zero maintenance
                calls.
              </p>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  support_agent
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Reception, Mail &amp; IT Support
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Professional front-desk guest hospitality, courier &amp; mail
                handling, high-speed printing, and on-call IT troubleshooting.
              </p>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  coffee
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Daily Housekeeping &amp; Pantry
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Sanitized workstations, breakout lounges, and stocked tea/coffee
                stations managed daily by our on-site facility team.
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

      {/* 6. Bottom CTA Band */}
      <section
        id="contact"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Book a Coworking Tour
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
              Find the Right Desk, Cabin, or Managed Floor in Gurugram.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Tell us your team size and preferred hub—Sector 32 or Udyog
              Vihar—and we will arrange a guided walkthrough within 24 hours.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+book+a+coworking+tour%21"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Schedule a Coworking Tour</span>
            </a>
          </div>
        </div>
      </section>
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

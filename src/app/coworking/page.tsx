import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ReadMoreCard } from "@/components/ReadMoreCard";
import { TopUtilityBar } from "@/components/TopUtilityBar";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Flexespaces — Coworking Spaces in Gurugram",
  description:
    "Backed by the Flexettle real estate ecosystem, our coworking hubs in Sector 32 & Udyog Vihar eliminate fit-out CapEx and rigid leases—giving startups, MSMEs, SMEs, and corporates move-in ready desks, private cabins, and managed offices from Day 1.",
};

export default async function CoworkingPage() {
  const udyogVihar = await getPropertyById("udyog-vihar");
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="coworking" />

      <main id="top" className="flex-1">
        {/* 1. Coworking Pillar Hero */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                COWORKING PILLAR · SECTOR 32 &amp; UDYOG VIHAR, GURUGRAM
              </span>
              <h1
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                data-design-text-token="display-lg"
              >
                What <span className="text-primary">Coworking</span> Means at
                Flexespaces.
              </h1>
              <p
                className="font-body text-body-lg text-on-surface-variant text-pretty max-w-2xl"
                data-design-text-token="body-lg"
              >
                Backed by the Flexettle real estate ecosystem, our coworking
                hubs eliminate fit-out CapEx and rigid leases—giving startups,
                MSMEs, SMEs, and corporates move-in ready desks, private cabins,
                and managed offices from Day 1.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-gutter-md">
              <div className="w-full bg-surface-container-low border border-outline rounded-lg p-gutter-lg grid grid-cols-3 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    2
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Gurugram Hubs
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    2–100+
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Flexible Seats
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    4,000
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Sq. Ft. Managed
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center lg:justify-end gap-gutter-md w-full">
                <a
                  href="#workspace-types"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    Explore Workspace Types
                  </span>
                </a>
                <a
                  href="#property-sector-32"
                  data-component-id="button-secondary"
                  data-component-type="button"
                  data-component-variant="secondary"
                  className="inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    View Our 2 Locations
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Workspace Types Explained: Flexible Workspaces & Dedicated Offices (with Read More) */}
        <section
          id="workspace-types"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                OUR COWORKING FORMATS
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Flexible Workspaces &amp; Dedicated Offices Explained
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Understand what we mean by each workspace format—seat counts,
                who it fits best, and how your team scales without friction.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
              <ReadMoreCard
                id="details-flex-desks"
                icon="desk"
                badge="2–20 SEATS"
                eyebrow="FLEXIBLE WORKSPACES · ₹5,500–₹6,500 / SEAT"
                title="Flexible Desks"
                summary="Ergonomic desks in an open, collaborative workspace zone. Ideal when you want plug-and-play seats without committing to a closed room."
                detailHeading="What this means for your team:"
                detailBody="You pay strictly per active seat on flexible monthly terms. Scale from 2 desks to 20 as new hires join, with full access to dual-ISP fiber, printing, breakout lounges, and bookable meeting rooms—zero deposit lock-ins or fit-out delays."
                bestFor={["Startups", "MSMEs"]}
              />

              <ReadMoreCard
                id="details-private-cabins"
                icon="meeting_room"
                badge="4–100+ SEATS"
                eyebrow="FLEXIBLE WORKSPACES · ₹5,500–₹6,500 / SEAT"
                title="Private Cabins"
                summary="Lockable, glass-partitioned office suites reserved exclusively for your company, combining acoustic privacy with shared hub amenities."
                detailHeading="What this means for your team:"
                detailBody="Your team gets a dedicated, secure keycard/biometric suite—from compact 4-seat rooms up to 100+ seat department wings. You keep confidential calls inside your own walls while sharing reception, pantry, and AV boardrooms on demand."
                bestFor={["SMEs", "Corporates", "Startups"]}
              />

              <ReadMoreCard
                id="details-dedicated-offices"
                icon="domain"
                badge="2,000–4,000 SQ. FT."
                eyebrow="MANAGED SPACES · PRICE ON REQUEST"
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
          className="bg-surface border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 border border-outline rounded-lg overflow-hidden bg-surface-container-low">
              <img
                src="/images/hub-sector-32.jpg"
                alt="Flexespaces Sector 32 Gurugram coworking hub interior"
                className="w-full h-72 md:h-80 object-cover block"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  COWORKING LOCATION 01 · CENTRAL GURUGRAM
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-primary-container tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  FROM ₹5,500 / SEAT
                </span>
              </div>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Flexespaces — Sector 32, Gurugram
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Built for fast-moving startups, MSMEs, and regional teams
                seeking immediate connectivity to NH-48 and HUDA City Centre
                Metro—featuring flexible desk zones, private cabins, and shared
                boardrooms.
              </p>
              <div className="flex flex-wrap gap-gutter-xs">
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  2–20 FLEX DESKS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  4–50 SEAT CABINS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface"
                  data-design-text-token="mono-sm"
                >
                  NEAR NH-48 &amp; METRO
                </span>
              </div>
              <div className="pt-gutter-sm">
                <Link
                  href="/sector-44"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-11 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    View Sector 32 Property
                  </span>
                  <span
                    className="material-symbols-outlined text-title-md"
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
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-md order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  COWORKING LOCATION 02 · CORPORATE CORRIDOR
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-primary-container tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  UP TO 4,000 SQ. FT.
                </span>
              </div>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                {udyogVihar?.name || "Flexespaces — Udyog Vihar, Gurugram"}
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                {udyogVihar?.overview ||
                  "Positioned in Gurugram's prime enterprise district near Cyber City—designed for corporates, MNCs, and scaling SMEs needing large private cabins and custom-built managed office floors."}
              </p>
              <div className="flex flex-wrap gap-gutter-xs">
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  UP TO 100+ SEAT CABINS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  2,000–4,000 SQ. FT. MANAGED
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface"
                  data-design-text-token="mono-sm"
                >
                  5 MINS TO CYBER CITY
                </span>
              </div>
              <div className="pt-gutter-sm">
                <Link
                  href="/udyog-vihar"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-11 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    View Udyog Vihar Property
                  </span>
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 border border-outline rounded-lg overflow-hidden bg-surface order-1 lg:order-2">
              <img
                src={udyogVihar?.images[0]?.url || "/images/hub-udyog-vihar.jpg"}
                alt={
                  udyogVihar?.images[0]?.alt ||
                  "Flexespaces Udyog Vihar Gurugram corporate coworking and managed office floor"
                }
                className="w-full h-72 md:h-80 object-cover block"
              />
            </div>
          </div>
        </section>

        {/* 5. Coworking-Only Services Offered by Flexespaces */}
        <section
          id="coworking-services"
          className="bg-surface border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  COWORKING SERVICES
                </span>
                <h2
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                  data-design-text-token="headline-lg"
                >
                  Everything Included in Our Coworking Spaces
                </h2>
                <p
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  Every seat, cabin, and managed floor comes with
                  enterprise-grade infrastructure and on-site hospitality—covered
                  under one predictable monthly invoice.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    wifi
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Dual-ISP Enterprise Fiber &amp; VLAN
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Redundant high-speed internet with 99.9% uptime, dedicated LAN
                  ports, and isolated VLANs for managed enterprise suites.
                </p>
              </div>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    meeting_room
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  AV Boardrooms &amp; Meeting Suites
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Client-ready conference rooms equipped with 4K displays,
                  acoustic insulation, and video conferencing—bookable via
                  monthly credits.
                </p>
              </div>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    fingerprint
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  24/7 Biometric Access &amp; CCTV
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Round-the-clock smart access control, staffed security desks,
                  and visitor logging so your team can work across global time
                  zones.
                </p>
              </div>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    bolt
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  100% Power Backup &amp; HVAC
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Uninterrupted DG power backup and central climate control—no
                  outages, no utility billing headaches, and zero maintenance
                  calls.
                </p>
              </div>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    support_agent
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Reception, Mail &amp; IT Support
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Professional front-desk guest hospitality, courier &amp; mail
                  handling, high-speed printing, and on-call IT troubleshooting.
                </p>
              </div>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    coffee
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Daily Housekeeping &amp; Pantry
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Sanitized workstations, breakout lounges, and stocked
                  tea/coffee stations managed daily by our on-site facility team.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Bottom CTA Band */}
        <section
          id="contact"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                BOOK A COWORKING TOUR
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
                data-design-text-token="headline-md"
              >
                Find the Right Desk, Cabin, or Managed Floor in Gurugram.
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Tell us your team size and preferred hub—Sector 32 or Udyog
                Vihar—and we will arrange a guided walkthrough within 24 hours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+book+a+coworking+tour%21"
                target="_blank"
                rel="noopener noreferrer"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span
                  className="font-label text-label-lg"
                  data-design-text-token="label-lg"
                >
                  Schedule a Coworking Tour
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer activePage="coworking" />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TopUtilityBar } from "@/components/TopUtilityBar";
import { getBlogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
  description:
    "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence for corporate teams and professionals.",
};

const TESTIMONIALS = [
  {
    tag: "UDYOG VIHAR · 3,000 SQ. FT.",
    quote:
      "“We moved our 45-person consulting team into Udyog Vihar within 72 hours. Dual-ISP fiber, biometric access, and client-ready boardrooms worked out of the box.”",
    author: "Raghavendra Nair",
    role: "VP Operations, North India Advisory",
  },
  {
    tag: "SECTOR 32 · 26 SEATS",
    quote:
      "“After our Series A, we needed to scale from 8 flex desks to a 26-seat cabin without locking cash into interiors. Flexespaces Sector 32 expanded our space in one week.”",
    author: "Ananya Deshmukh",
    role: "Co-Founder, FinStack Labs",
  },
  {
    tag: "COLIVING · PRIVATE FLOOR",
    quote:
      "“Booking a 12-room Private Floor at Flexespaces Residences gave our relocating onboarding batch hotel-grade comfort with a single corporate invoice.”",
    author: "Vikramaditya Mehta",
    role: "Managing Director, Aurelia Supply Chain",
  },
  {
    tag: "SECTOR 44 · 40 SEATS",
    quote:
      "“Being 5 minutes from HUDA City Centre Metro made daily commutes effortless for our advisory partners, and the 16-seater AV boardroom is always client-ready.”",
    author: "Meenakshi Kulkarni",
    role: "Partner, Meridian Strategy Group",
  },
  {
    tag: "COLIVING · GUEST HOUSE",
    quote:
      "“Our visiting leadership team stayed at a Flexespaces Corporate Guest House for six weeks—zero brokerage, dedicated caretaker staff, and spotless daily housekeeping.”",
    author: "Siddharth Malhotra",
    role: "Head of Workplace, Kestrel Global",
  },
];

export default async function HomePage() {
  const publishedBlogs = await getBlogs({ publishedOnly: true });
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="home" />

      <main id="top" className="flex-1">
        {/* 1. Banner (Hero Section) */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-section-md pb-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                GURUGRAM · SECTOR 32, UDYOG VIHAR &amp; COLIVING
              </span>
              <h1
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                data-design-text-token="display-lg"
              >
                Smart <span className="text-primary">Coworking</span> &amp; Curated{" "}
                <span className="text-primary">Coliving</span> in Gurugram.
              </h1>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-gutter-lg">
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty lg:text-right"
                data-design-text-token="body-md"
              >
                Two distinct ecosystems under one trusted roof—plug-and-play{" "}
                <strong className="font-semibold text-on-surface">
                  Coworking
                </strong>{" "}
                across Sector 32 &amp; Udyog Vihar, and a dedicated{" "}
                <strong className="font-semibold text-on-surface">
                  Coliving
                </strong>{" "}
                residence for corporate teams and professionals.
              </p>
              <div className="flex flex-wrap items-center lg:justify-end gap-gutter-md">
                <a
                  href="#coworking"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    Explore Coworking
                  </span>
                </a>
                <a
                  href="#coliving"
                  data-component-id="button-secondary"
                  data-component-type="button"
                  data-component-variant="secondary"
                  className="inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    Explore Coliving
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Full-Width Hero Image */}
          <div className="w-full border-t border-outline bg-surface-container-low">
            <img
              src="/images/hero-coworking.jpg"
              alt="Sunlit modern Flexespaces coworking lounge and glass-walled private suites in Gurugram"
              className="w-full h-72 md:h-96 lg:h-[448px] object-cover block"
            />
          </div>
        </section>

        {/* 2. Deliveries (Track Record & Highlights) */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  className="font-display text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums"
                  data-design-text-token="headline-lg"
                >
                  2
                </span>
                <span
                  className="font-body text-body-md text-on-surface"
                  data-design-text-token="body-md"
                >
                  Coworking Hubs (Sector 32 &amp; Udyog Vihar)
                </span>
              </div>
              <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  className="font-display text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums"
                  data-design-text-token="headline-lg"
                >
                  1
                </span>
                <span
                  className="font-body text-body-md text-on-surface"
                  data-design-text-token="body-md"
                >
                  Dedicated Coliving Property in Gurugram
                </span>
              </div>
              <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  className="font-display text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums"
                  data-design-text-token="headline-lg"
                >
                  2–100+
                </span>
                <span
                  className="font-body text-body-md text-on-surface"
                  data-design-text-token="body-md"
                >
                  Seats &amp; 2,000–4,000 sq. ft. Managed Offices
                </span>
              </div>
              <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-xs">
                <span
                  className="font-display text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums"
                  data-design-text-token="headline-lg"
                >
                  99.9%
                </span>
                <span
                  className="font-body text-body-md text-on-surface"
                  data-design-text-token="body-md"
                >
                  Uptime on Power &amp; Enterprise Internet
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Dedicated Section: Coworking Spaces (Sector 32 & Udyog Vihar) */}
        <section
          id="coworking"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col items-start md:items-end gap-gutter-sm shrink-0">
                <span
                  className="font-display text-display-lg-mobile md:text-display-lg font-bold text-primary leading-none"
                  data-design-text-token="display-lg"
                >
                  Coworking
                </span>
                <Link
                  href="/coworking"
                  className="font-label text-label-lg text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                >
                  <span data-design-text-token="label-lg">
                    View Coworking Locations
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

            {/* Offerings-First Showcase: 8-col Offerings Left + 4-col Supporting Location & Tour CTA Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              {/* Left (Primary Focus): Coworking Offerings */}
              <div className="lg:col-span-8 flex flex-col gap-gutter-md justify-between">
                {/* Offering 1: Flexible Workspaces (Flexible Desks + Private Cabins) */}
                <div className="border border-outline rounded-lg p-gutter-lg bg-surface flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          desk
                        </span>
                      </div>
                      <div>
                        <h3
                          className="font-title text-title-lg text-on-surface"
                          data-design-text-token="title-lg"
                        >
                          Flexible Workspaces
                        </h3>
                        <span
                          className="font-body text-body-sm text-on-surface-variant"
                          data-design-text-token="body-sm"
                        >
                          Plug-and-play seating for individuals &amp; growing teams
                        </span>
                      </div>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-primary tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      ₹5,500 – ₹6,500 / SEAT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-md border-t border-outline">
                    {/* Sub-option A: Flexible Desks */}
                    <div className="rounded-sm bg-surface-container-low border border-outline p-gutter-md flex flex-col justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                          <span
                            className="font-title text-title-md text-on-surface"
                            data-design-text-token="title-md"
                          >
                            Flexible Desks
                          </span>
                          <span
                            className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-mono text-mono-sm text-primary tabular-nums"
                            data-design-text-token="mono-sm"
                          >
                            2–20 SEATS
                          </span>
                        </div>
                        <p
                          className="font-body text-body-sm text-on-surface-variant"
                          data-design-text-token="body-sm"
                        >
                          Ready-to-use desks in a shared open workspace—ideal
                          when you need seats without locking into a full room.
                          Add or reduce seats monthly as your team shifts.
                        </p>
                      </div>
                      <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
                        <span
                          className="font-mono text-mono-sm text-on-surface-variant"
                          data-design-text-token="mono-sm"
                        >
                          BEST SUITED FOR
                        </span>
                        <div className="flex flex-wrap gap-gutter-xs">
                          <span
                            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                            data-design-text-token="label-md"
                          >
                            <span
                              className="material-symbols-outlined text-body-md text-primary"
                              aria-hidden="true"
                            >
                              rocket_launch
                            </span>
                            Startups
                          </span>
                          <span
                            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                            data-design-text-token="label-md"
                          >
                            <span
                              className="material-symbols-outlined text-body-md text-primary"
                              aria-hidden="true"
                            >
                              storefront
                            </span>
                            MSMEs
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sub-option B: Private Cabins */}
                    <div className="rounded-sm bg-surface-container-low border border-outline p-gutter-md flex flex-col justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                          <span
                            className="font-title text-title-md text-on-surface"
                            data-design-text-token="title-md"
                          >
                            Private Cabins
                          </span>
                          <span
                            className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-mono text-mono-sm text-primary tabular-nums"
                            data-design-text-token="mono-sm"
                          >
                            4–100+ SEATS
                          </span>
                        </div>
                        <p
                          className="font-body text-body-sm text-on-surface-variant"
                          data-design-text-token="body-sm"
                        >
                          Enclosed, lockable office suites reserved solely for
                          your team. Available from compact 4-seat rooms up to
                          100+ seat department wings.
                        </p>
                      </div>
                      <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
                        <span
                          className="font-mono text-mono-sm text-on-surface-variant"
                          data-design-text-token="mono-sm"
                        >
                          BEST SUITED FOR
                        </span>
                        <div className="flex flex-wrap gap-gutter-xs">
                          <span
                            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                            data-design-text-token="label-md"
                          >
                            <span
                              className="material-symbols-outlined text-body-md text-primary"
                              aria-hidden="true"
                            >
                              business_center
                            </span>
                            SMEs
                          </span>
                          <span
                            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                            data-design-text-token="label-md"
                          >
                            <span
                              className="material-symbols-outlined text-body-md text-primary"
                              aria-hidden="true"
                            >
                              domain
                            </span>
                            Corporates
                          </span>
                          <span
                            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                            data-design-text-token="label-md"
                          >
                            <span
                              className="material-symbols-outlined text-body-md text-primary"
                              aria-hidden="true"
                            >
                              rocket_launch
                            </span>
                            Startups
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Offering 2: Dedicated Offices (Managed Spaces) */}
                <div className="border border-outline rounded-lg p-gutter-lg bg-surface flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          domain
                        </span>
                      </div>
                      <div>
                        <h3
                          className="font-title text-title-lg text-on-surface"
                          data-design-text-token="title-lg"
                        >
                          Dedicated Offices (Managed Spaces)
                        </h3>
                        <span
                          className="font-body text-body-sm text-on-surface-variant"
                          data-design-text-token="body-sm"
                        >
                          Full-floor custom offices for enterprise &amp; scaling
                          teams
                        </span>
                      </div>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      PRICE ON REQUEST
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline">
                    <span
                      className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-primary tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      2,000–4,000 SQ. FT.
                    </span>
                    <span
                      className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      <span
                        className="material-symbols-outlined text-body-md text-primary"
                        aria-hidden="true"
                      >
                        architecture
                      </span>
                      Custom Floor &amp; Branding
                    </span>
                    <span className="text-outline-variant" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      <span
                        className="material-symbols-outlined text-body-md text-primary"
                        aria-hidden="true"
                      >
                        lan
                      </span>
                      Dedicated VLAN Fiber
                    </span>
                    <span className="text-outline-variant" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      <span
                        className="material-symbols-outlined text-body-md text-primary"
                        aria-hidden="true"
                      >
                        verified
                      </span>
                      SLA Facility Mgmt
                    </span>
                  </div>
                </div>
              </div>

              {/* Right (Supporting): Compact Location Visual + Book a Tour CTA */}
              <div className="lg:col-span-4 border border-outline rounded-lg overflow-hidden bg-surface flex flex-col justify-between">
                <div>
                  <img
                    src="/images/hub-sector-32.jpg"
                    alt="Flexespaces Coworking hubs across Sector 32 and Udyog Vihar, Gurugram"
                    className="w-full h-48 lg:h-52 object-cover block border-b border-outline"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                    <span
                      className="font-mono text-mono-sm text-primary"
                      data-design-text-token="mono-sm"
                    >
                      2 GURUGRAM HUBS
                    </span>
                    <h4
                      className="font-title text-title-md text-on-surface"
                      data-design-text-token="title-md"
                    >
                      Sector 32 &amp; Udyog Vihar
                    </h4>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Move-in ready desks, private suites, and managed floors
                      starting at ₹5,500/seat/mo.
                    </span>
                  </div>
                </div>
                <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                    data-design-text-token="mono-sm"
                  >
                    MON–SAT · 9AM–7PM
                  </span>
                  <a
                    href="#contact"
                    data-component-id="button-primary"
                    data-component-type="button"
                    data-component-variant="primary"
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-xs min-h-9 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 shrink-0"
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      calendar_month
                    </span>
                    <span
                      className="font-label text-label-md"
                      data-design-text-token="label-md"
                    >
                      Book a Tour
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Dedicated Section: Coliving Spaces (Separate Residential Property) */}
        <section id="coliving" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end md:justify-end gap-gutter-md">
              <div className="flex flex-col items-start md:items-end gap-gutter-sm shrink-0">
                <span
                  className="font-display text-5xl md:text-6xl font-bold text-primary leading-none"
                  data-design-text-token="display-lg"
                >
                  Coliving
                </span>
                <Link
                  href="/coliving"
                  className="font-label text-label-lg text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                >
                  <span data-design-text-token="label-lg">
                    View Coliving Property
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

            {/* Split Architectural Showcase: Photo Left + 3 Coliving Tiers Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              {/* Left: Residential Property Visual */}
              <div className="lg:col-span-6 border border-outline rounded-lg overflow-hidden bg-surface-container-low flex flex-col justify-between">
                <img
                  src="/images/coliving-residence.jpg"
                  alt="Flexespaces Residences sunlit modern residential coliving suite in Gurugram"
                  className="w-full h-72 md:h-96 lg:h-full min-h-[320px] object-cover block"
                />
                <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    GURUGRAM · SEPARATE FROM COWORKING
                  </span>
                  <span
                    className="font-mono text-mono-sm text-primary tabular-nums"
                    data-design-text-token="mono-sm"
                  >
                    STARTING AT ₹3,500 / NIGHT
                  </span>
                </div>
              </div>

              {/* Right: 3 Coliving Tiers */}
              <div className="lg:col-span-6 flex flex-col gap-gutter-md justify-between">
                {/* Tier 1: Flex Rooms */}
                <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-9 h-9 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          bed
                        </span>
                      </div>
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        Flex Rooms
                      </h3>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-primary tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      ₹3,500 / NIGHT
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      2–6 ROOMS
                    </span>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Individual executives, visiting founders &amp; small
                      project teams
                    </span>
                  </div>
                </div>

                {/* Tier 2: Complete Private Floor */}
                <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-9 h-9 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          apartment
                        </span>
                      </div>
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        Complete Private Floor
                      </h3>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-primary tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      ₹3,500 / NIGHT
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      3–30 ROOMS
                    </span>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Corporate training batches, relocating teams &amp; SME
                      project groups
                    </span>
                  </div>
                </div>

                {/* Tier 3: Guest House */}
                <div className="border border-outline rounded-lg p-gutter-lg bg-surface-container-low flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-9 h-9 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          home_work
                        </span>
                      </div>
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        Guest House
                      </h3>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      AVAILABLE ON REQUEST
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      160–540 SQ. YARDS
                    </span>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Exclusive full-building corporate guest houses for MNC
                      leadership
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Who We Cater To: Visual Segment Showcase */}
        <section
          id="about"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  WHO WE CATER TO
                </span>
                <h2
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                  data-design-text-token="headline-lg"
                >
                  Tailored Workspaces &amp; Stays for Every Business Stage
                </h2>
              </div>
              <a
                href="#contact"
                className="font-label text-label-lg text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
              >
                <span data-design-text-token="label-lg">
                  Compare Segment Plans
                </span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {/* 1. Corporates */}
              <article
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <img
                    src="/images/segment-corporates.jpg"
                    alt="Sleek glass-walled corporate enterprise office suite at Flexespaces Gurugram"
                    className="w-full h-44 object-cover border-b border-outline block"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          domain
                        </span>
                      </div>
                      <span
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        UP TO 100 SEATS
                      </span>
                    </div>

                    <header className="flex flex-col gap-gutter-xs">
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        Corporates
                      </h3>
                      <p
                        className="font-body text-body-sm text-on-surface-variant"
                        data-design-text-token="body-sm"
                      >
                        Enterprise &amp; MNC teams
                      </p>
                    </header>

                    <ul className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline">
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          square_foot
                        </span>
                        <span>2,000–4,000 sq. ft. Managed</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          meeting_room
                        </span>
                        <span>Private Cabins up to 100 seats</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          apartment
                        </span>
                        <span>Private Floors &amp; Guest Houses</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    UDYOG VIHAR
                  </span>
                  <a
                    href="#contact"
                    className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                  >
                    <span data-design-text-token="label-md">
                      Enterprise Brief
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </footer>
              </article>

              {/* 2. Startups */}
              <article
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <img
                    src="/images/segment-startups.jpg"
                    alt="Bright collaborative startup hub with young founders working at Flexespaces"
                    className="w-full h-44 object-cover border-b border-outline block"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          rocket_launch
                        </span>
                      </div>
                      <span
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        FROM ₹5,500/SEAT
                      </span>
                    </div>

                    <header className="flex flex-col gap-gutter-xs">
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        Startups
                      </h3>
                      <p
                        className="font-body text-body-sm text-on-surface-variant"
                        data-design-text-token="body-sm"
                      >
                        Capital-efficient agile teams
                      </p>
                    </header>

                    <ul className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline">
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          desk
                        </span>
                        <span>Flex Desks (2–20 seats)</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          payments
                        </span>
                        <span>Zero fit-out cost</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          trending_up
                        </span>
                        <span>Scalable Private Cabins</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    SECTOR 32
                  </span>
                  <a
                    href="#contact"
                    className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                  >
                    <span data-design-text-token="label-md">Startup Plans</span>
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </footer>
              </article>

              {/* 3. SMEs */}
              <article
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <img
                    src="/images/segment-smes.jpg"
                    alt="Polished private team cabin and executive boardroom for SMEs at Flexespaces"
                    className="w-full h-44 object-cover border-b border-outline block"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          business_center
                        </span>
                      </div>
                      <span
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        PRIVATE CABINS
                      </span>
                    </div>

                    <header className="flex flex-col gap-gutter-xs">
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        SMEs
                      </h3>
                      <p
                        className="font-body text-body-sm text-on-surface-variant"
                        data-design-text-token="body-sm"
                      >
                        Small &amp; medium enterprises
                      </p>
                    </header>

                    <ul className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline">
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          meeting_room
                        </span>
                        <span>Client-ready private offices</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          support_agent
                        </span>
                        <span>Boardrooms &amp; reception</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          receipt_long
                        </span>
                        <span>All-inclusive monthly billing</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    BOTH HUBS
                  </span>
                  <a
                    href="#contact"
                    className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                  >
                    <span data-design-text-token="label-md">View Cabins</span>
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </footer>
              </article>

              {/* 4. MSMEs */}
              <article
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <img
                    src="/images/segment-msmes.jpg"
                    alt="Clean sunlit dedicated desk zone for lean MSME teams at Flexespaces"
                    className="w-full h-44 object-cover border-b border-outline block"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          storefront
                        </span>
                      </div>
                      <span
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        LEAN TEAMS
                      </span>
                    </div>

                    <header className="flex flex-col gap-gutter-xs">
                      <h3
                        className="font-title text-title-lg text-on-surface"
                        data-design-text-token="title-lg"
                      >
                        MSMEs
                      </h3>
                      <p
                        className="font-body text-body-sm text-on-surface-variant"
                        data-design-text-token="body-sm"
                      >
                        Micro, small &amp; emerging
                      </p>
                    </header>

                    <ul className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline">
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          location_on
                        </span>
                        <span>Sector 32 &amp; Udyog Vihar</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          desk
                        </span>
                        <span>Compact team cabins</span>
                      </li>
                      <li
                        className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface"
                        data-design-text-token="body-sm"
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary shrink-0"
                          aria-hidden="true"
                        >
                          verified_user
                        </span>
                        <span>Prestigious business address</span>
                      </li>
                    </ul>
                  </div>
                </div>
                <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    BOTH HUBS
                  </span>
                  <a
                    href="#contact"
                    className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                  >
                    <span data-design-text-token="label-md">MSME Options</span>
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </footer>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Why Us: Problems, Solutions & Services */}
        <section
          id="why-us"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                WHY FLEXESPACES
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Built to Remove Every Office &amp; Stay Friction
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Traditional offices and corporate guest houses lock up capital
                and leadership focus. We deliver move-in-ready coworking and
                coliving from Day 1.
              </p>
            </div>

            {/* Problems vs Solutions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {/* Problems Column */}
              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-lg h-full">
                <div className="flex items-center gap-gutter-sm border-b border-outline pb-gutter-md">
                  <span
                    className="material-symbols-outlined text-title-lg text-on-surface-variant"
                    aria-hidden="true"
                  >
                    error_outline
                  </span>
                  <h3
                    className="font-headline text-headline-sm text-on-surface"
                    data-design-text-token="headline-sm"
                  >
                    The Problems Businesses Face Today
                  </h3>
                </div>
                <ul className="flex flex-col gap-gutter-md">
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-on-surface"
                      data-design-text-token="title-md"
                    >
                      High CapEx &amp; Rigid Leases
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Traditional offices and corporate guest houses lock up
                      capital in heavy security deposits, fit-outs, and long
                      lock-in periods.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-on-surface"
                      data-design-text-token="title-md"
                    >
                      Operational Headaches
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Managing housekeeping, IT/Wi-Fi, power backup, security,
                      and vendor bills drains leadership focus.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-on-surface"
                      data-design-text-token="title-md"
                    >
                      Inability to Scale
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Growing from 4 to 100 seats—or accommodating a visiting
                      20-person project team—is slow and expensive in
                      conventional setups.
                    </p>
                  </li>
                </ul>
              </div>

              {/* Solutions Column */}
              <div className="bg-surface border border-primary rounded-lg p-gutter-lg flex flex-col gap-gutter-lg h-full">
                <div className="flex items-center gap-gutter-sm border-b border-outline pb-gutter-md">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <h3
                    className="font-headline text-headline-sm text-on-surface"
                    data-design-text-token="headline-sm"
                  >
                    Our Solutions
                  </h3>
                </div>
                <ul className="flex flex-col gap-gutter-md">
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-primary"
                      data-design-text-token="title-md"
                    >
                      Zero CapEx, Move-In Ready
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Both our coworking centers and our coliving property are
                      100% furnished and operational from Day 1.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-primary"
                      data-design-text-token="title-md"
                    >
                      Flexible Terms &amp; Instant Scalability
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Scale your desks, private cabins, or coliving rooms as
                      your team evolves.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span
                      className="font-title text-title-md text-primary"
                      data-design-text-token="title-md"
                    >
                      End-to-End Management
                    </span>
                    <p
                      className="font-body text-body-md text-on-surface-variant"
                      data-design-text-token="body-md"
                    >
                      Dedicated on-site teams, enterprise-grade internet, 100%
                      power backup, and consistent hospitality.
                    </p>
                  </li>
                </ul>
              </div>
            </div>

            {/* Our Services */}
            <div className="flex flex-col gap-gutter-md pt-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h3
                  className="font-headline text-headline-sm text-on-surface"
                  data-design-text-token="headline-sm"
                >
                  Our Offerings
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
                <div className="bg-surface border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm h-full">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    desk
                  </span>
                  <h4
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Flexible Desks
                  </h4>
                  <p
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    2–20 seats in Sector 32 &amp; Udyog Vihar starting at
                    ₹5,500/seat.
                  </p>
                </div>
                <div className="bg-surface border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm h-full">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    meeting_room
                  </span>
                  <h4
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Private Cabins
                  </h4>
                  <p
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    4–100+ seats with acoustic privacy and boardroom access.
                  </p>
                </div>
                <div className="bg-surface border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm h-full">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    domain
                  </span>
                  <h4
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Managed Spaces
                  </h4>
                  <p
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    2,000–4,000 sq. ft. custom-built dedicated offices.
                  </p>
                </div>
                <div className="bg-surface border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm h-full">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    apartment
                  </span>
                  <h4
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Coliving Residences
                  </h4>
                  <p
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Flex Rooms (2–6) &amp; Private Floors (3–30) from
                    ₹3,500/night.
                  </p>
                </div>
                <div className="bg-surface border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm h-full">
                  <span
                    className="material-symbols-outlined text-title-lg text-primary"
                    aria-hidden="true"
                  >
                    home_work
                  </span>
                  <h4
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Guest Houses
                  </h4>
                  <p
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    160–540 sq. yards full-building stays for MNC leadership.
                  </p>
                </div>
              </div>

              {/* View All Services Button */}
              <div id="all-services" className="flex justify-center pt-gutter-sm">
                <a
                  href="#contact"
                  data-component-id="button-secondary"
                  data-component-type="button"
                  data-component-variant="secondary"
                  className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-11 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    View All Services
                  </span>
                  <span
                    className="material-symbols-outlined text-title-md text-primary"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Testimonials — Continuous Horizontal Carousel */}
        <section
          id="testimonials"
          className="bg-surface border-b border-outline overflow-hidden"
        >
          <div className="py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-sm">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                CLIENT STORIES
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance max-w-2xl"
                data-design-text-token="headline-lg"
              >
                Trusted Across Gurugram Workspaces &amp; Stays
              </h2>
            </div>

            {/* Seamless Infinite Horizontal Marquee */}
            <div
              className="w-full overflow-hidden"
              aria-label="Client testimonials carousel"
            >
              <div className="animate-testimonial-marquee">
                {[0, 1].map((trackIndex) => (
                  <div
                    key={trackIndex}
                    aria-hidden={trackIndex === 1}
                    className="flex items-stretch gap-gutter-lg pr-gutter-lg shrink-0"
                  >
                    {TESTIMONIALS.map((item) => (
                      <article
                        key={`${trackIndex}-${item.author}`}
                        data-component-id="card-elevated"
                        data-component-type="card"
                        data-component-variant="elevated"
                        className="w-[320px] sm:w-[360px] lg:w-[400px] shrink-0 bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg"
                      >
                        <div className="flex flex-col gap-gutter-md">
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <span
                              className="material-symbols-outlined text-headline-sm text-primary"
                              aria-hidden="true"
                            >
                              format_quote
                            </span>
                            <span
                              className="font-mono text-mono-sm text-primary tabular-nums"
                              data-design-text-token="mono-sm"
                            >
                              {item.tag}
                            </span>
                          </div>
                          <p
                            className="font-body text-body-md text-on-surface text-pretty"
                            data-design-text-token="body-md"
                          >
                            {item.quote}
                          </p>
                        </div>
                        <footer className="pt-gutter-md border-t border-outline flex flex-col gap-gutter-xs">
                          <span
                            className="font-title text-title-md text-on-surface"
                            data-design-text-token="title-md"
                          >
                            {item.author}
                          </span>
                          <span
                            className="font-body text-body-sm text-on-surface-variant"
                            data-design-text-token="body-sm"
                          >
                            {item.role}
                          </span>
                        </footer>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. Quick Tour CTA Band */}
        <section
          id="contact"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                CONTACT US
              </span>
              <h2
                className="font-headline text-headline-md text-on-surface text-balance"
                data-design-text-token="headline-md"
              >
                Don&apos;t Worry — We Are Here to Assist You.
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Whether you need 2 flex desks in Sector 32, a 50-seat private
                cabin in Udyog Vihar, a 3,000 sq. ft. managed office, or a
                private coliving floor for your team—we&apos;ll guide you with
                complete transparency and zero pressure.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
                target="_blank"
                rel="noopener noreferrer"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="font-label text-label-lg"
                  data-design-text-token="label-lg"
                >
                  Request a Callback / Book a Tour
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 9. Blog Section — Continuous Horizontal Carousel (Just Above Footer) */}
        <section
          id="blogs"
          className="bg-surface border-b border-outline overflow-hidden"
        >
          <div className="py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  INSIGHTS &amp; RESOURCES
                </span>
                <h2
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                  data-design-text-token="headline-lg"
                >
                  Latest From the Flexespaces Journal
                </h2>
              </div>
              <Link
                href="/blog"
                className="font-label text-label-lg text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change shrink-0"
              >
                <span data-design-text-token="label-lg">View All Blogs</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>

            {/* Seamless Infinite Horizontal Blog Carousel */}
            <div
              className="w-full overflow-hidden"
              aria-label="Flexespaces blog articles carousel"
            >
              <div className="animate-blog-marquee">
                {[0, 1].map((trackIndex) => (
                  <div
                    key={trackIndex}
                    aria-hidden={trackIndex === 1}
                    className="flex items-stretch gap-gutter-lg pr-gutter-lg shrink-0"
                  >
                    {publishedBlogs.map((post) => (
                      <article
                        key={`${trackIndex}-${post.id}`}
                        data-component-id="card-action"
                        data-component-type="card"
                        data-component-variant="action"
                        className="w-[320px] sm:w-[360px] lg:w-[400px] shrink-0 bg-surface-container-low border border-outline rounded-lg overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <Link
                            href={`/blog/${post.slug}`}
                            tabIndex={trackIndex === 1 ? -1 : undefined}
                            className="block overflow-hidden border-b border-outline"
                          >
                            <img
                              src={post.image}
                              alt={post.imageAlt}
                              className="w-full h-48 object-cover block"
                            />
                          </Link>
                          <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                            <div className="flex items-center justify-between gap-gutter-sm">
                              <span
                                className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                                data-design-text-token="mono-sm"
                              >
                                {post.category}
                              </span>
                              <span
                                className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                                data-design-text-token="mono-sm"
                              >
                                {post.readTime}
                              </span>
                            </div>
                            <Link
                              href={`/blog/${post.slug}`}
                              tabIndex={trackIndex === 1 ? -1 : undefined}
                              className="font-title text-title-lg text-on-surface hover:text-primary transition-colors duration-state-change text-balance"
                              data-design-text-token="title-lg"
                            >
                              {post.title}
                            </Link>
                            <p
                              className="font-body text-body-sm text-on-surface-variant text-pretty"
                              data-design-text-token="body-sm"
                            >
                              {post.excerpt}
                            </p>
                          </div>
                        </div>
                        <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
                          <span
                            className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                            data-design-text-token="mono-sm"
                          >
                            {post.date}
                          </span>
                          <Link
                            href={`/blog/${post.slug}`}
                            tabIndex={trackIndex === 1 ? -1 : undefined}
                            className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                          >
                            <span data-design-text-token="label-md">
                              Read Article
                            </span>
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              arrow_forward
                            </span>
                          </Link>
                        </footer>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer activePage="home" />
    </div>
  );
}

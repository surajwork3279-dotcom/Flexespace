import type { Metadata } from "next";
import Link from "next/link";
import { BlogCarousel } from "@/components/BlogCarousel";
import { FounderCallBooking } from "@/components/FounderCallBooking";
import { HomeFaqSection } from "@/components/HomeFaqSection";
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
  return generateCmsRouteMetadata("/", {
    title: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
    description:
      "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence for corporate teams and professionals in Gurugram.",
  });
}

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
    tag: "SECTOR 32 · 40 SEATS",
    quote:
      "“Being minutes from Rajiv Chowk, NH-48, and HUDA City Centre Metro made daily commutes effortless for our advisory partners, and the 16-seater AV boardroom is always client-ready.”",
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
  const [publishedBlogs, cmsPage, settings] = await Promise.all([
    getBlogs({ publishedOnly: true }),
    getPageBySlug("/"),
    getAllSettings(),
  ]);

  const testimonialsList =
    settings.global_testimonials.length > 0
      ? settings.global_testimonials
      : TESTIMONIALS.map((t, i) => ({ id: `t-${i}`, ...t }));
  const schemas = resolvePageSchemas(cmsPage, settings.global_faqs, true);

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
          globalTestimonials={testimonialsList}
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
      {/* 1. Banner (Hero Section) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin pt-section-sm pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              {cmsPage?.content.heroEyebrow ||
                "Gurugram · Sector 32, Udyog Vihar & Coliving"}
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              {cmsPage?.content.h1 ||
                "Smart Coworking & Curated Coliving in Gurugram."}
            </h1>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-6">
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty lg:text-right">
              Two distinct ecosystems under one trusted roof—plug-and-play{" "}
              <strong className="font-semibold text-light-on-surface">
                Coworking
              </strong>{" "}
              across Sector 32 &amp; Udyog Vihar, and a dedicated{" "}
              <strong className="font-semibold text-light-on-surface">
                Coliving
              </strong>{" "}
              residence for corporate teams and professionals.
            </p>
            <div className="flex flex-wrap items-center lg:justify-end gap-3">
              <a
                href="#coworking"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Explore Coworking</span>
              </a>
              <a
                href="#coliving"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Explore Coliving</span>
              </a>
            </div>
          </div>
        </div>

        {/* Full-Width Hero Image */}
        <div className="w-full border-t border-light-outline-variant bg-light-surface-container-low">
          <img
            src="/images/hero-coworking.jpg"
            alt="Sunlit modern Flexespaces coworking lounge and glass-walled private suites in Gurugram"
            width={1344}
            height={756}
            fetchPriority="high"
            decoding="async"
            className="w-full h-72 md:h-96 lg:h-[448px] object-cover block"
          />
        </div>
      </section>

      {/* 2. Deliveries (Track Record & Highlights) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface-container-low flex flex-col gap-1.5">
              <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
                2
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                Coworking Hubs (Sector 32 &amp; Udyog Vihar)
              </span>
            </div>
            <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface-container-low flex flex-col gap-1.5">
              <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
                1
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                Dedicated Coliving Property in Gurugram
              </span>
            </div>
            <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface-container-low flex flex-col gap-1.5">
              <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
                2–250+
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                Seats &amp; 2,000–4,000 sq. ft. Managed Offices
              </span>
            </div>
            <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface-container-low flex flex-col gap-1.5">
              <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
                99.9%
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                Uptime on Power &amp; Enterprise Internet
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dedicated Section: Coworking Spaces */}
      <section
        id="coworking"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Coworking · Sector 32 &amp; Udyog Vihar
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Plug-and-Play Coworking &amp; Managed Offices
              </h2>
            </div>
            <Link
              href="/coworking"
              className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change shrink-0"
            >
              <span>View Coworking Locations</span>
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>

          {/* Offerings-First Showcase: 8-col Offerings Left + 4-col Supporting Location & Tour CTA Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left (Primary Focus): Coworking Offerings */}
            <div className="lg:col-span-8 flex flex-col gap-4 justify-between">
              {/* Offering 1: Flexible Workspaces (Flexible Desks + Private Cabins) */}
              <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        desk
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        Flexible Workspaces
                      </h3>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Plug-and-play seating for individuals &amp; growing
                        teams
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                    ₹5,500 – ₹6,500 / SEAT
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-light-outline-variant">
                  {/* Sub-option A: Flexible Desks */}
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          Flexible Desks
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                          2–20 Seats
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Ready-to-use desks in a shared open workspace—ideal when
                        you need seats without locking into a full room. Add or
                        reduce seats monthly as your team shifts.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        Best Suited For
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            rocket_launch
                          </span>
                          Startups
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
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
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          Private Cabins
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                          4–250+ Seats
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Enclosed, lockable office suites reserved solely for
                        your team. Available from compact 4-seat rooms up to
                        250+ seat department wings.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        Best Suited For
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            business_center
                          </span>
                          SMEs
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            domain
                          </span>
                          Corporates
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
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
              <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        domain
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        Dedicated Offices (Managed Spaces)
                      </h3>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Full-floor custom offices for enterprise &amp; scaling
                        teams
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant tabular-nums">
                    PRICE ON REQUEST
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-light-outline-variant">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                    2,000–4,000 sq. ft.
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      architecture
                    </span>
                    Custom Floor &amp; Branding
                  </span>
                  <span
                    className="text-light-outline-variant"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      lan
                    </span>
                    Dedicated VLAN Fiber
                  </span>
                  <span
                    className="text-light-outline-variant"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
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
            <div className="lg:col-span-4 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface flex flex-col justify-between">
              <div>
                <img
                  src="/images/hub-sector-32.jpg"
                  alt="Flexespaces Coworking hubs across Sector 32 and Udyog Vihar, Gurugram"
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-48 lg:h-52 object-cover block border-b border-light-outline-variant"
                />
                <div className="p-6 flex flex-col gap-1.5">
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    2 Gurugram Hubs
                  </span>
                  <h4 className="font-title text-title-md text-light-on-surface">
                    Sector 32 &amp; Udyog Vihar
                  </h4>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Move-in ready desks, private suites, and managed floors
                    starting at ₹5,500/seat/mo.
                  </span>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  MON–SAT · 9AM–7PM
                </span>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 min-h-10 font-label text-label-md whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    calendar_month
                  </span>
                  <span>Book a Tour</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Dedicated Section: Coliving Spaces (1:1 Mirror of Coworking Layout) */}
      <section
        id="coliving"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Coliving · Separate Residential Property
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Dedicated Corporate Coliving &amp; Guest Houses
              </h2>
            </div>
            <Link
              href="/coliving"
              className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change shrink-0"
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

          {/* 1:1 Offerings-First Showcase: 8-col Stay Formats Left + 4-col Supporting Residence Visual & Tour CTA Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left (Primary Focus): Coliving Offerings */}
            <div className="lg:col-span-8 flex flex-col gap-4 justify-between">
              {/* Offering 1: Flexible Corporate Stays (Flex Rooms + Complete Private Floor) */}
              <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        bed
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        Flexible Corporate Stays
                      </h3>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Furnished executive suites &amp; exclusive team floors
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                    ₹1,05,000 / ROOM / MO
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-light-outline-variant">
                  {/* Sub-option A: Flex Rooms */}
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          Flex Rooms
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                          2–6 Rooms
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Move-in ready furnished suites in a calm residential
                        enclave—ideal for visiting founders, consultants, and
                        small project teams with monthly flexibility.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        Best Suited For
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            rocket_launch
                          </span>
                          Startups
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            person
                          </span>
                          Visiting Founders
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-option B: Complete Private Floor */}
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          Complete Private Floor
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                          3–30 Rooms
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        An entire keycard-secured residential floor reserved
                        solely for your relocating staff, onboarding cohorts, or
                        corporate training batches.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                        Best Suited For
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            business_center
                          </span>
                          SMEs
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-light-primary"
                            aria-hidden="true"
                          >
                            domain
                          </span>
                          Corporates
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Offering 2: Corporate Guest Houses */}
              <div className="border border-light-outline-variant rounded-lg p-6 bg-light-surface flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        home_work
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">
                        Corporate Guest Houses
                      </h3>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Exclusive full-building managed residences for MNC
                        leadership
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant tabular-nums">
                    PRICE ON REQUEST
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-light-outline-variant">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                    160–540 sq. yards
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      cleaning_services
                    </span>
                    Daily Housekeeping &amp; Dining
                  </span>
                  <span
                    className="text-light-outline-variant"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      fingerprint
                    </span>
                    24/7 Caretaker &amp; Security
                  </span>
                  <span
                    className="text-light-outline-variant"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      receipt_long
                    </span>
                    Single GST Invoice
                  </span>
                </div>
              </div>
            </div>

            {/* Right (Supporting): Compact Residence Visual + Book a Tour CTA */}
            <div className="lg:col-span-4 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface flex flex-col justify-between">
              <div>
                <img
                  src="/images/coliving-residence.jpg"
                  alt="Flexespaces Residences sunlit modern residential coliving suite in Sushant Lok Phase I, Gurugram"
                  width={1152}
                  height={864}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-48 lg:h-52 object-cover block border-b border-light-outline-variant"
                />
                <div className="p-6 flex flex-col gap-1.5">
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    1 Dedicated Residence
                  </span>
                  <h4 className="font-title text-title-md text-light-on-surface">
                    Sushant Lok Phase I, Gurugram
                  </h4>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Separate residential enclave near IFFCO Chowk Metro &amp;
                    Sector 44 starting at ₹1,05,000/room/mo.
                  </span>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  MON–SAT · 9AM–7PM
                </span>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 min-h-10 font-label text-label-md whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    calendar_month
                  </span>
                  <span>Book a Tour</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Who We Cater To: Visual Segment Showcase */}
      <section
        id="about"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Who We Cater To
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Tailored Workspaces &amp; Stays for Every Business Stage
              </h2>
            </div>
            <a
              href="#contact"
              className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change shrink-0"
            >
              <span>Compare Segment Plans</span>
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {/* 1. Corporates */}
            <article className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change">
              <div>
                <img
                  src="/images/segment-corporates.jpg"
                  alt="Sleek glass-walled corporate enterprise office suite at Flexespaces Gurugram"
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover border-b border-light-outline-variant block"
                />
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        domain
                      </span>
                    </div>
                    <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                      UP TO 250+ SEATS
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      Corporates
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Enterprise &amp; MNC teams
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        square_foot
                      </span>
                      <span>2,000–4,000 sq. ft. Managed</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        meeting_room
                      </span>
                      <span>Private Cabins up to 250+ seats</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        apartment
                      </span>
                      <span>Private Floors &amp; Guest Houses</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Udyog Vihar
                </span>
                <a
                  href="#contact"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>Enterprise Brief</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </article>

            {/* 2. Startups */}
            <article className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change">
              <div>
                <img
                  src="/images/segment-startups.jpg"
                  alt="Bright collaborative startup hub with young founders working at Flexespaces"
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover border-b border-light-outline-variant block"
                />
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        rocket_launch
                      </span>
                    </div>
                    <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                      FROM ₹5,500/SEAT
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      Startups
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Capital-efficient agile teams
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        desk
                      </span>
                      <span>Flex Desks (2–20 seats)</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        payments
                      </span>
                      <span>Zero fit-out cost</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        trending_up
                      </span>
                      <span>Scalable Private Cabins</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Sector 32
                </span>
                <a
                  href="#contact"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>Startup Plans</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </article>

            {/* 3. SMEs */}
            <article className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change">
              <div>
                <img
                  src="/images/segment-smes.jpg"
                  alt="Polished private team cabin and executive boardroom for SMEs at Flexespaces"
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover border-b border-light-outline-variant block"
                />
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        business_center
                      </span>
                    </div>
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      Private Cabins
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      SMEs
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Small &amp; medium enterprises
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        meeting_room
                      </span>
                      <span>Client-ready private offices</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        support_agent
                      </span>
                      <span>Boardrooms &amp; reception</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        receipt_long
                      </span>
                      <span>All-inclusive monthly billing</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Both Hubs
                </span>
                <a
                  href="#contact"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>View Cabins</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </article>

            {/* 4. MSMEs */}
            <article className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change">
              <div>
                <img
                  src="/images/segment-msmes.jpg"
                  alt="Clean sunlit dedicated desk zone for lean MSME teams at Flexespaces"
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-44 object-cover border-b border-light-outline-variant block"
                />
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        storefront
                      </span>
                    </div>
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      Lean Teams
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      MSMEs
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Micro, small &amp; emerging
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <span>Sector 32 &amp; Udyog Vihar</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        desk
                      </span>
                      <span>Compact team cabins</span>
                    </li>
                    <li className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        verified_user
                      </span>
                      <span>Prestigious business address</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Both Hubs
                </span>
                <a
                  href="#contact"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>MSME Options</span>
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6. Why Us: Problems, Solutions & Offerings */}
      <section
        id="why-us"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Why Flexespaces
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Built to Remove Every Office &amp; Stay Friction
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Traditional offices and corporate guest houses lock up capital and
              leadership focus. We deliver move-in-ready coworking and coliving
              from Day 1.
            </p>
          </div>

          {/* Problems vs Solutions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Problems Column */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-6 h-full">
              <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-4">
                <span
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  error_outline
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  The Problems Businesses Face Today
                </h3>
              </div>
              <ul className="flex flex-col gap-4">
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-on-surface">
                    High CapEx &amp; Rigid Leases
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Traditional offices and corporate guest houses lock up
                    capital in heavy security deposits, fit-outs, and long
                    lock-in periods.
                  </p>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-on-surface">
                    Operational Headaches
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Managing housekeeping, IT/Wi-Fi, power backup, security, and
                    vendor bills drains leadership focus.
                  </p>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-on-surface">
                    Inability to Scale
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Growing from 4 to 250+ seats—or accommodating a visiting
                    20-person project team—is slow and expensive in conventional
                    setups.
                  </p>
                </li>
              </ul>
            </div>

            {/* Solutions Column */}
            <div className="bg-light-surface border border-light-primary rounded-lg p-6 flex flex-col gap-6 h-full">
              <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-4">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Our Solutions
                </h3>
              </div>
              <ul className="flex flex-col gap-4">
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-primary">
                    Zero CapEx, Move-In Ready
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Both our coworking centers and our coliving property are
                    100% furnished and operational from Day 1.
                  </p>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-primary">
                    Flexible Terms &amp; Instant Scalability
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Scale your desks, private cabins, or coliving rooms as your
                    team evolves.
                  </p>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-primary">
                    End-to-End Management
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Dedicated on-site teams, enterprise-grade internet, 100%
                    power backup, and consistent hospitality.
                  </p>
                </li>
              </ul>
            </div>
          </div>

          {/* Our Offerings */}
          <div className="flex flex-col gap-4 pt-4">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Our Offerings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 h-full">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    desk
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  Flexible Desks
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  2–20 seats in Sector 32 &amp; Udyog Vihar starting at
                  ₹5,500/seat.
                </p>
              </div>
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 h-full">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    meeting_room
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  Private Cabins
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  4–250+ seats with acoustic privacy and boardroom access.
                </p>
              </div>
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 h-full">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    domain
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  Managed Spaces
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  2,000–4,000 sq. ft. custom-built dedicated offices.
                </p>
              </div>
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 h-full">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    apartment
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  Coliving Residences
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Flex Rooms (2–6) &amp; Private Floors (3–30) from
                  ₹1,05,000/month.
                </p>
              </div>
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 h-full">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    home_work
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  Guest Houses
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  160–540 sq. yards full-building stays for MNC leadership.
                </p>
              </div>
            </div>

            {/* View All Services Button */}
            <div id="all-services" className="flex justify-center pt-2">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>View All Services</span>
                <span
                  className="material-symbols-outlined text-[18px]"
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
        className="bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden"
      >
        <div className="py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="max-w-7xl w-full mx-auto px-5 md:px-page-margin flex flex-col gap-2">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              Client Stories
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance max-w-2xl">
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
                  className="flex items-stretch gap-6 pr-6 shrink-0"
                >
                  {testimonialsList.map((item) => (
                    <article
                      key={`${trackIndex}-${item.author}`}
                      className="w-[320px] sm:w-[360px] lg:w-[400px] shrink-0 bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="material-symbols-outlined text-[24px] text-light-primary"
                            aria-hidden="true"
                          >
                            format_quote
                          </span>
                          <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                            {item.tag}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface text-pretty">
                          {item.quote}
                        </p>
                      </div>
                      <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-0.5">
                        <span className="font-title text-title-md text-light-on-surface">
                          {item.author}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {item.role}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Interactive Contact & 15-Minute Founder Video Call Booking */}
      <section
        id="contact"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
          <FounderCallBooking
            eyebrow="Contact Us · 15-Minute Advisory Call"
            heading="Book a 15-Minute Video Call"
            description="Whether you need 2 flex desks in Sector 32, a 50-seat private cabin in Udyog Vihar, a 3,000 sq. ft. managed office, or a private coliving floor in Gurugram—reserve a morning slot between 9:00 AM and 10:00 AM IST."
            showWhatsAppDirect
          />
        </div>
      </section>

      {/* 9. Blog Section — Contained Carousel with Left & Right Arrows */}
      <section
        id="blogs"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Insights &amp; Resources
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Latest From the Flexespaces Journal
              </h2>
            </div>
            <Link
              href="/blogs"
              className="font-label text-label-lg text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1.5 transition-colors duration-state-change shrink-0"
            >
              <span>View All Blogs</span>
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>

          <BlogCarousel posts={publishedBlogs} />
        </div>
      </section>

      {(cmsPage?.content.sections?.length ?? 0) > 0 && (
        <PageBuilderRenderer
          sections={cmsPage!.content.sections}
          globalTestimonials={testimonialsList}
          globalFaqs={settings.global_faqs}
        />
      )}

      {/* 10. Frequently Asked Questions (Bottom of Home Screen) */}
      <HomeFaqSection items={settings.global_faqs} />
      <CustomCodeInjector customFooter={cmsPage?.customFooter} slot="footer" />
    </main>
  );
}

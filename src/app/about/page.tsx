import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FounderCallBooking } from "@/components/FounderCallBooking";
import { Header } from "@/components/Header";
import { TopUtilityBar } from "@/components/TopUtilityBar";

export const metadata: Metadata = {
  title: "Flexespaces — About Us & Founder's Note",
  description:
    "Meet the founder of Flexespaces, explore our vision and mission, discover our Corporate Real Estate Advisory (Flexettle) and Portfolio Management (Flexewealth) verticals, and book a 15-minute morning video call.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="about" />

      <main id="top" className="flex-1">
        {/* 1. Founder Portrait & Message */}
        <section id="founder" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            {/* Left: Founder Photo */}
            <div className="lg:col-span-5">
              <div className="border border-outline rounded-lg overflow-hidden bg-surface-container-low">
                <img
                  src="/images/founder-portrait.jpg"
                  alt="Portrait of the Founder of Flexespaces in Gurugram"
                  className="w-full h-96 md:h-[440px] object-cover object-top block"
                />
                <div className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Founder &amp; Managing Director
                  </span>
                  <span
                    className="font-mono text-mono-sm text-primary"
                    data-design-text-token="mono-sm"
                  >
                    FLEXESPACES · FLEXETTLE
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Message from the Founder */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                ABOUT US · A NOTE FROM OUR FOUNDER
              </span>
              <h1
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                data-design-text-token="display-lg"
              >
                Built to Take{" "}
                <span className="text-primary">Real Estate Friction</span> Off
                Your Plate.
              </h1>

              <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-primary"
                  aria-hidden="true"
                >
                  format_quote
                </span>
                <p
                  className="font-body text-body-lg text-on-surface text-pretty"
                  data-design-text-token="body-lg"
                >
                  “When companies grow in Gurugram, real estate shouldn&apos;t
                  slow them down. Heavy security deposits, multi-month interior
                  fit-outs, and unpredictable hotel bills pull leadership
                  attention away from building the business.”
                </p>
                <p
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  We created Flexespaces—alongside our corporate advisory and
                  portfolio management verticals—to give startups, MSMEs, SMEs,
                  and enterprises one accountable partner for workspaces,
                  residential stays, and long-term real estate strategy. Every
                  desk, cabin, managed floor, and coliving suite is built so
                  your team can walk in and operate from Day 1.
                </p>
                <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span
                      className="font-title text-title-md text-on-surface"
                      data-design-text-token="title-md"
                    >
                      Founder, Flexespaces
                    </span>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Sector 32, Udyog Vihar &amp; Residences · Gurugram
                    </span>
                  </div>
                  <a
                    href="#book-call"
                    className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                  >
                    <span data-design-text-token="label-md">
                      Book a 15-Min Video Call
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md"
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
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                PURPOSE &amp; DIRECTION
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Our Vision &amp; Mission
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              {/* Vision Card */}
              <article className="bg-surface border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-md h-full">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-title-lg"
                      aria-hidden="true"
                    >
                      visibility
                    </span>
                  </div>
                  <span
                    className="font-mono text-mono-sm text-primary"
                    data-design-text-token="mono-sm"
                  >
                    OUR VISION
                  </span>
                </div>
                <h3
                  className="font-headline text-headline-sm text-on-surface"
                  data-design-text-token="headline-sm"
                >
                  One Trusted Ecosystem for Work &amp; Stay
                </h3>
                <p
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  To be Gurugram&apos;s most dependable real estate ecosystem
                  for flexible workspaces and curated residential stays—enabling
                  businesses to scale smoothly from a 2-seat desk to a 4,000 sq.
                  ft. headquarters without CapEx friction.
                </p>
              </article>

              {/* Mission Card */}
              <article className="bg-surface border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-md h-full">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-title-lg"
                      aria-hidden="true"
                    >
                      flag
                    </span>
                  </div>
                  <span
                    className="font-mono text-mono-sm text-primary"
                    data-design-text-token="mono-sm"
                  >
                    OUR MISSION
                  </span>
                </div>
                <h3
                  className="font-headline text-headline-sm text-on-surface"
                  data-design-text-token="headline-sm"
                >
                  Day-One Readiness with Institutional Precision
                </h3>
                <p
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  Deliver move-in ready coworking hubs and hotel-grade coliving
                  residences backed by 99.9% power and fiber uptime, transparent
                  monthly billing, and hands-on facility management for every
                  team size.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 3. Our 2 Other Verticals: Flexettle & Flexesquare */}
        <section id="ecosystem" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                BEYOND COWORKING &amp; COLIVING
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Our 2 Other Real Estate Verticals
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Flexespaces operates alongside two specialized sister
                verticals—supporting enterprise real estate transactions and
                end-to-end asset management.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {/* Vertical 1: Flexettle — Corporate Real Estate Advisory */}
              <article className="bg-surface-container-low border border-outline rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-title-lg"
                        aria-hidden="true"
                      >
                        handshake
                      </span>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-primary"
                      data-design-text-token="mono-sm"
                    >
                      CORPORATE REAL ESTATE ADVISORY
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      Flexettle
                    </h3>
                    <p
                      className="font-body text-body-md text-on-surface-variant text-pretty"
                      data-design-text-token="body-md"
                    >
                      Strategic commercial real estate advisory for corporates,
                      MNCs, and high-growth enterprises—handling tenant
                      representation, lease negotiations, expansion planning,
                      and build-to-suit headquarters across NCR.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Tenant Representation
                    </span>
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Lease Advisory
                    </span>
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Build-to-Suit HQ
                    </span>
                  </div>
                </div>

                <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    FLEXETTLE.VERCEL.APP
                  </span>
                  <a
                    href="https://flexettle.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-component-id="button-secondary"
                    data-component-type="button"
                    data-component-variant="secondary"
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-surface hover:bg-surface-container text-on-surface border border-outline-variant px-gutter-md py-gutter-xs min-h-10 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <span
                      className="font-label text-label-md"
                      data-design-text-token="label-md"
                    >
                      Visit Flexettle
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md text-primary"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                  </a>
                </div>
              </article>

              {/* Vertical 2: Flexewealth — Portfolio Real Estate Management */}
              <article className="bg-surface-container-low border border-outline rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-title-lg"
                        aria-hidden="true"
                      >
                        analytics
                      </span>
                    </div>
                    <span
                      className="font-mono text-mono-sm text-primary"
                      data-design-text-token="mono-sm"
                    >
                      PORTFOLIO REAL ESTATE MANAGEMENT
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      Flexewealth
                    </h3>
                    <p
                      className="font-body text-body-md text-on-surface-variant text-pretty"
                      data-design-text-token="body-md"
                    >
                      End-to-end portfolio real estate management for landlords,
                      family offices, and institutional property
                      owners—maximizing occupancy, yield, tenant retention, and
                      day-to-day asset governance.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Asset Governance
                    </span>
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Yield Optimization
                    </span>
                    <span
                      className="inline-flex items-center rounded-full bg-surface border border-outline px-gutter-md py-gutter-xs font-label text-label-md text-on-surface"
                      data-design-text-token="label-md"
                    >
                      Tenant Operations
                    </span>
                  </div>
                </div>

                <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant"
                    data-design-text-token="mono-sm"
                  >
                    FLEXEWEALTH.VERCEL.APP
                  </span>
                  <a
                    href="https://flexewealth.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-component-id="button-secondary"
                    data-component-type="button"
                    data-component-variant="secondary"
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-surface hover:bg-surface-container text-on-surface border border-outline-variant px-gutter-md py-gutter-xs min-h-10 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <span
                      className="font-label text-label-md"
                      data-design-text-token="label-md"
                    >
                      Visit Flexewealth
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md text-primary"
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

        {/* 4. Bottom CTA: Book a 15-Minute Video Call with the Founder (9:00–10:00 AM Slots) */}
        <section
          id="book-call"
          className="bg-surface-container-low border-b border-outline"
        >
          <div id="contact" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg">
            <FounderCallBooking />
          </div>
        </section>
      </main>

      <Footer activePage="about" />
    </div>
  );
}

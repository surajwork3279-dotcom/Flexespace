import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ReadMoreCard } from "@/components/ReadMoreCard";
import { TopUtilityBar } from "@/components/TopUtilityBar";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Flexespaces — Coliving Residences in Gurugram",
  description:
    "Located in a peaceful residential neighborhood separate from our coworking hubs, Flexespaces Residences delivers hotel-grade stays, private floors, and full corporate guest houses—without rigid leases or unpredictable hotel tariffs.",
};

export default async function ColivingPage() {
  const residences = await getPropertyById("residences");
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="coliving" />

      <main id="top" className="flex-1">
        {/* 1. Coliving Pillar Hero */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                COLIVING PILLAR · SEPARATE RESIDENTIAL PROPERTY, GURUGRAM
              </span>
              <h1
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                data-design-text-token="display-lg"
              >
                What <span className="text-primary">Coliving</span> Means at
                Flexespaces.
              </h1>
              <p
                className="font-body text-body-lg text-on-surface-variant text-pretty max-w-2xl"
                data-design-text-token="body-lg"
              >
                Located in a peaceful residential neighborhood separate from our
                coworking hubs, Flexespaces Residences delivers hotel-grade
                stays, private floors, and full corporate guest houses—without
                rigid leases or unpredictable hotel tariffs.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-gutter-md">
              <div className="w-full bg-surface-container-low border border-outline rounded-lg p-gutter-lg grid grid-cols-3 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    1
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Dedicated Residence
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    2–30
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Rooms &amp; Floors
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    540
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Sq. Yd. Guest House
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center lg:justify-end gap-gutter-md w-full">
                <a
                  href="#stay-formats"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    Explore Stay Formats
                  </span>
                </a>
                <a
                  href="#coliving-property"
                  data-component-id="button-secondary"
                  data-component-type="button"
                  data-component-variant="secondary"
                  className="inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
                    View Our Property
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Stay Formats Explained: Flex Rooms, Private Floors & Guest Houses (with Read More) */}
        <section
          id="stay-formats"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                OUR COLIVING FORMATS
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                Flex Rooms, Private Floors &amp; Guest Houses Explained
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Understand what we mean by each residential format—room counts,
                who it fits best, and how teams stay together comfortably.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
              <ReadMoreCard
                id="details-flex-rooms"
                icon="bed"
                badge="2–6 ROOMS"
                eyebrow="INDIVIDUAL & SHORT STAYS · ₹3,500 / NIGHT"
                title="Flex Rooms"
                summary="Fully furnished, private suites booked on demand for visiting founders, consultants, and small project teams."
                detailHeading="What this means for your team:"
                detailBody="Book 2 to 6 rooms for days, weeks, or months at a fixed nightly rate—with daily housekeeping, work-ready desks, and fast fiber Wi-Fi included, avoiding surge hotel pricing."
                bestFor={["Startups", "Visiting Founders"]}
              />

              <ReadMoreCard
                id="details-private-floor"
                icon="apartment"
                badge="3–30 ROOMS"
                eyebrow="TEAM BATCHES · ₹3,500 / NIGHT"
                title="Complete Private Floor"
                summary="An entire residential floor reserved exclusively for your relocating staff, onboarding cohorts, or training batches."
                detailHeading="What this means for your team:"
                detailBody="Your group gets a dedicated keycard-secured floor with 3 to 30 rooms, a shared residential lounge, and consolidated corporate GST billing—keeping teams together in a safe, consistent environment."
                bestFor={["SMEs", "Corporates"]}
              />

              <ReadMoreCard
                id="details-guest-house"
                icon="home_work"
                badge="160–540 SQ. YARDS"
                eyebrow="FULL-BUILDING STAYS · AVAILABLE ON REQUEST"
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
          className="bg-surface border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 border border-outline rounded-lg overflow-hidden bg-surface-container-low">
              <img
                src={
                  residences?.images[0]?.url || "/images/coliving-residence.jpg"
                }
                alt={
                  residences?.images[0]?.alt ||
                  "Flexespaces Residences sunlit modern residential coliving suite in Gurugram"
                }
                className="w-full h-72 md:h-80 object-cover block"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  RESIDENTIAL PROPERTY · SEPARATE FROM COWORKING
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-primary-container tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  FROM ₹3,500 / NIGHT
                </span>
              </div>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                {residences?.name || "Flexespaces Residences — Gurugram"}
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                {residences?.overview ||
                  "A quiet, dedicated residential property separate from our Sector 32 and Udyog Vihar coworking hubs—offering individual Flex Rooms, 3–30 room Private Floors, and full-building Corporate Guest Houses."}
              </p>
              <div className="flex flex-wrap gap-gutter-xs">
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  2–6 FLEX ROOMS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  3–30 ROOM FLOORS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface tabular-nums"
                  data-design-text-token="mono-sm"
                >
                  160–540 SQ. YD. GUEST HOUSE
                </span>
              </div>
              <div className="pt-gutter-sm">
                <Link
                  href="/residences"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-11 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="font-label text-label-lg"
                    data-design-text-token="label-lg"
                  >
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
          </div>
        </section>

        {/* 4. Coliving-Only Services Offered by Flexespaces */}
        <section
          id="coliving-services"
          className="bg-surface-container-low border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  COLIVING SERVICES
                </span>
                <h2
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
                  data-design-text-token="headline-lg"
                >
                  Everything Included in Our Coliving Stays
                </h2>
                <p
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  Every room, private floor, and guest house includes
                  hotel-grade hospitality and corporate billing—managed
                  end-to-end by our residential team.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    cleaning_services
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Daily Housekeeping &amp; Linen
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Hotel-grade room sanitization, fresh linen changes, and
                  on-demand laundry support for effortless long and short stays.
                </p>
              </div>

              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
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
                  High-Speed Wi-Fi &amp; Work Desks
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Dedicated ergonomic study/work desks and reliable high-speed
                  fiber Wi-Fi in every suite for seamless remote calls.
                </p>
              </div>

              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    restaurant
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Curated Dining &amp; Pantry
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Freshly prepared breakfast and meal plans alongside shared
                  residential kitchenettes stocked for visiting teams.
                </p>
              </div>

              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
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
                  24/7 Security &amp; Caretaker
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Round-the-clock staffed caretaker desk, biometric floor
                  access, and CCTV monitoring for complete peace of mind.
                </p>
              </div>

              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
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
                  100% Power Backup &amp; AC
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Uninterrupted DG power backup, climate control, and hot
                  water—all utilities bundled with zero surprise bills.
                </p>
              </div>

              <div className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    receipt_long
                  </span>
                </div>
                <h3
                  className="font-title text-title-md text-on-surface"
                  data-design-text-token="title-md"
                >
                  Consolidated GST Billing
                </h3>
                <p
                  className="font-body text-body-sm text-on-surface-variant"
                  data-design-text-token="body-sm"
                >
                  Single corporate GST invoice for HR and finance
                  teams—eliminating fragmented hotel reimbursements.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Bottom CTA Band */}
        <section id="contact" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                BOOK A COLIVING STAY OR TOUR
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
                data-design-text-token="headline-md"
              >
                Reserve Flex Rooms, a Private Floor, or a Corporate Guest House.
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Share your headcount and stay dates, and our residential team
                will arrange a property walkthrough or custom corporate quote.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+enquire+about+coliving+in+Gurugram%21"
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
                  Schedule a Residence Tour
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer activePage="coliving" />
    </div>
  );
}

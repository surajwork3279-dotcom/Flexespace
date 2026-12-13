"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function Header() {
  const pathname = usePathname() || "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [offeringsOpen, setOfferingsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLElement>(null);

  const isHome = pathname === "/";
  const isAbout = pathname === "/about";
  const isCoworking =
    pathname === "/coworking" ||
    pathname === "/sector-44" ||
    pathname === "/udyog-vihar";
  const isColiving = pathname === "/coliving" || pathname === "/residences";
  const isOfferingsActive = isCoworking || isColiving;
  const isBlog = pathname.startsWith("/blog");

  useEffect(() => {
    setOfferingsOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOfferingsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOfferingsOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const contactHref = isHome ? "#contact" : "/#contact";

  return (
    <header
      ref={menuContainerRef}
      className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin h-20 flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand Logo Lockup */}
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded"
        >
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              corporate_fare
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg font-semibold tracking-tight leading-none text-light-on-surface">
              FLEXESPACES
            </span>
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant tracking-wider uppercase leading-tight mt-0.5">
              COWORKING &amp; COLIVING
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 shrink-0"
        >
          <Link
            href="/"
            className={
              isHome
                ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
                : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change ease-state-change"
            }
          >
            Home
          </Link>
          <Link
            href="/about"
            className={
              isAbout
                ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
                : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change ease-state-change"
            }
          >
            About
          </Link>

          {/* Offerings Full-Width Mega Menu Trigger */}
          <button
            id="offerings-menu-btn"
            type="button"
            aria-expanded={offeringsOpen}
            aria-controls="offerings-mega-menu"
            onClick={(e) => {
              e.stopPropagation();
              setOfferingsOpen((prev) => !prev);
            }}
            className={
              isOfferingsActive || offeringsOpen
                ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1 inline-flex items-center gap-1 transition-colors duration-state-change ease-state-change"
                : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 inline-flex items-center gap-1 transition-colors duration-state-change ease-state-change"
            }
          >
            <span>Offerings</span>
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              {offeringsOpen ? "expand_less" : "expand_more"}
            </span>
          </button>

          <Link
            href={isHome ? "#testimonials" : "/#testimonials"}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change ease-state-change"
          >
            Media Gallery
          </Link>
          <Link
            href="/blogs"
            className={
              isBlog
                ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
                : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change ease-state-change"
            }
          >
            Blog
          </Link>
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={contactHref}
            className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 sm:px-5 py-2.5 min-h-10 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            Contact Us
          </Link>

          {/* Mobile Menu Button */}
          <button
            id="mobile-menu-toggle"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded bg-light-surface hover:bg-light-surface-container-low text-light-on-surface border border-light-outline-variant w-10 h-10 transition-colors duration-state-change ease-state-change"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Full-Width Offerings Mega Menu */}
      <div
        id="offerings-mega-menu"
        hidden={!offeringsOpen}
        className="hidden lg:block absolute left-0 right-0 top-full w-full bg-light-surface border-b border-light-outline-variant shadow-ambient z-40"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-gutter-xl grid grid-cols-12 gap-gutter-xl">
          {/* Column 1: Coworking (5 cols) */}
          <div className="col-span-5 flex flex-col justify-between gap-gutter-md pr-gutter-xl border-r border-light-outline-variant">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    domain
                  </span>
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    COWORKING
                  </span>
                </div>
                <Link
                  href="/coworking"
                  onClick={() => setOfferingsOpen(false)}
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>View All Coworking</span>
                  <span
                    className="material-symbols-outlined text-[13px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <Link
                  href="/coworking#workspace-types"
                  onClick={() => setOfferingsOpen(false)}
                  className={
                    isCoworking
                      ? "flex items-start gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant transition-colors duration-state-change"
                      : "flex items-start gap-gutter-md p-gutter-md rounded border border-transparent hover:bg-light-surface-container-low hover:border-light-outline-variant transition-colors duration-state-change"
                  }
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      desk
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs flex-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span
                        className={
                          isCoworking
                            ? "font-title text-title-md text-light-primary"
                            : "font-title text-title-md text-light-on-surface"
                        }
                      >
                        Flexible Workspaces
                      </span>
                      <span className="font-mono text-label-sm text-light-primary tabular-nums">
                        ₹5,500–₹6,500 / SEAT
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Flexible Desks (2–20 Seats) &amp; Private Cabins (4–100+
                      Seats)
                    </span>
                  </div>
                </Link>

                <Link
                  href="/coworking#workspace-types"
                  onClick={() => setOfferingsOpen(false)}
                  className="flex items-start gap-gutter-md p-gutter-md rounded border border-transparent hover:bg-light-surface-container-low hover:border-light-outline-variant transition-colors duration-state-change"
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      domain
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs flex-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface">
                        Dedicated Offices
                      </span>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        2,000–4,000 SQ. FT.
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Custom full-floor Managed Spaces for enterprise &amp;
                      scaling teams
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-md border-t border-light-outline-variant">
              <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant mr-1">
                GURUGRAM HUBS:
              </span>
              <Link
                href="/sector-44"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-light-surface-container-low hover:bg-light-primary-container border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface hover:text-light-on-primary-container transition-colors duration-state-change"
              >
                Sector 44
              </Link>
              <Link
                href="/udyog-vihar"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-light-surface-container-low hover:bg-light-primary-container border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface hover:text-light-on-primary-container transition-colors duration-state-change"
              >
                Udyog Vihar
              </Link>
            </div>
          </div>

          {/* Column 2: Coliving (4 cols) */}
          <div className="col-span-4 flex flex-col justify-between gap-gutter-md pr-gutter-xl border-r border-light-outline-variant">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    apartment
                  </span>
                  <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                    COLIVING
                  </span>
                </div>
                <Link
                  href="/coliving"
                  onClick={() => setOfferingsOpen(false)}
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                >
                  <span>View All Coliving</span>
                  <span
                    className="material-symbols-outlined text-[13px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <Link
                  href="/coliving#stay-formats"
                  onClick={() => setOfferingsOpen(false)}
                  className={
                    isColiving
                      ? "flex items-start gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant transition-colors duration-state-change"
                      : "flex items-start gap-gutter-sm p-gutter-sm rounded border border-transparent hover:bg-light-surface-container-low hover:border-light-outline-variant transition-colors duration-state-change"
                  }
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      bed
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span
                      className={
                        isColiving
                          ? "font-title text-title-md text-light-primary"
                          : "font-title text-title-md text-light-on-surface"
                      }
                    >
                      Flex Room
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      2–6 Rooms · ₹3,500 / night
                    </span>
                  </div>
                </Link>

                <Link
                  href="/coliving#stay-formats"
                  onClick={() => setOfferingsOpen(false)}
                  className="flex items-start gap-gutter-sm p-gutter-sm rounded border border-transparent hover:bg-light-surface-container-low hover:border-light-outline-variant transition-colors duration-state-change"
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      apartment
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      Private Floor
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      3–30 Rooms · Corporate batches
                    </span>
                  </div>
                </Link>

                <Link
                  href="/coliving#stay-formats"
                  onClick={() => setOfferingsOpen(false)}
                  className="flex items-start gap-gutter-sm p-gutter-sm rounded border border-transparent hover:bg-light-surface-container-low hover:border-light-outline-variant transition-colors duration-state-change"
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      home_work
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      Guest House
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      160–540 sq. yards · Full building
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-md border-t border-light-outline-variant">
              <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant mr-1">
                PROPERTY:
              </span>
              <Link
                href="/residences"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-light-surface-container-low hover:bg-light-primary-container border border-light-outline-variant px-3 py-1 font-label text-label-md text-light-on-surface hover:text-light-on-primary-container transition-colors duration-state-change"
              >
                Flexespaces Residences
              </Link>
            </div>
          </div>

          {/* Column 3: Direct Consultation Card (3 cols) */}
          <div className="col-span-3 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                ZERO CAPEX · MOVE-IN READY
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">
                Need help selecting the right workspace or stay?
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Compare seats, private floors, or custom managed suites with our
                Gurugram advisory desk.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <Link
                href={contactHref}
                onClick={() => setOfferingsOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2.5 min-h-10 font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                Book a Free Tour
              </Link>
              <a
                href="https://wa.me/919899557876?text=Hi%20there%2C%20I%20want%20to%20know%20about%20Flexespaces%20coworking%20%26%20coliving%20spaces%20in%20Gurugram!"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-label-sm font-semibold text-light-primary hover:text-light-primary-hover tabular-nums inline-flex items-center justify-center gap-1.5 py-1"
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>+91 98995 57876</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-menu"
        hidden={!mobileMenuOpen}
        className="lg:hidden border-t border-light-outline-variant bg-light-surface px-5 py-4"
      >
        <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className={
              isHome
                ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
            }
          >
            Home
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className={
              isAbout
                ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
            }
          >
            About
          </Link>
          <Link
            href="/coworking"
            onClick={() => setMobileMenuOpen(false)}
            className={
              isCoworking
                ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
            }
          >
            Offerings — Coworking
          </Link>
          <Link
            href="/coliving"
            onClick={() => setMobileMenuOpen(false)}
            className={
              isColiving
                ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
            }
          >
            Offerings — Coliving
          </Link>
          <Link
            href={isHome ? "#testimonials" : "/#testimonials"}
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
          >
            Media Gallery
          </Link>
          <Link
            href="/blogs"
            onClick={() => setMobileMenuOpen(false)}
            className={
              isBlog
                ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg"
            }
          >
            Blog
          </Link>

          <div className="pt-3 mt-2 border-t border-light-outline-variant">
            <a
              href="https://wa.me/919899557876?text=Hi%20there%2C%20I%20want%20to%20know%20about%20Flexespaces%20coworking%20%26%20coliving%20spaces%20in%20Gurugram!"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-4 py-2.5 min-h-10 font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              <span
                className="material-symbols-outlined text-[16px] text-light-primary"
                aria-hidden="true"
              >
                chat
              </span>
              <span>WhatsApp Direct (+91 98995 57876)</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

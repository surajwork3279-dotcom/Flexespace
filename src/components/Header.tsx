"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type ActivePage = "home" | "about" | "coworking" | "coliving" | "sector-44" | "blog";

interface HeaderProps {
  activePage: ActivePage;
}

export function Header({ activePage }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [offeringsOpen, setOfferingsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLElement>(null);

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

  if (activePage === "sector-44") {
    return (
      <header className="sticky top-0 z-30 bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-18 py-gutter-md flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                corporate_fare
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="font-headline text-title-lg text-on-surface leading-none"
                data-design-text-token="title-lg"
              >
                Flexespaces
              </span>
              <span
                className="font-mono text-mono-sm text-on-surface-variant leading-tight hidden sm:inline"
                data-design-text-token="mono-sm"
              >
                Smart Coworking &amp; Coliving
              </span>
            </div>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-gutter-lg"
          >
            <Link
              href="/"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
              data-design-text-token="label-lg"
            >
              Home
            </Link>
            <a
              href="#top"
              className="font-label text-label-lg text-primary border-b-2 border-primary pb-gutter-xs"
              data-design-text-token="label-lg"
            >
              Location
            </a>
            <Link
              href="/#testimonials"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
              data-design-text-token="label-lg"
            >
              Media
            </Link>
            <Link
              href="/about"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
              data-design-text-token="label-lg"
            >
              About
            </Link>
            <Link
              href="/blog"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
              data-design-text-token="label-lg"
            >
              Blog
            </Link>
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-gutter-sm">
            <a
              href="#contact"
              data-component-id="button-primary"
              data-component-type="button"
              data-component-variant="primary"
              className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-md md:px-gutter-lg py-gutter-sm min-h-10 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span
                className="font-label text-label-lg"
                data-design-text-token="label-lg"
              >
                Book a Tour
              </span>
            </a>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-toggle"
              data-component-id="button-icon"
              data-component-type="button"
              data-component-variant="icon"
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline w-10 h-10 transition-colors duration-state-change ease-state-change"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                menu
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          id="mobile-menu"
          hidden={!mobileMenuOpen}
          className="lg:hidden border-t border-outline bg-surface px-gutter-md py-gutter-md"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-gutter-sm">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-gutter-xs"
              data-design-text-token="label-lg"
            >
              Home
            </Link>
            <a
              href="#top"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-primary py-gutter-xs"
              data-design-text-token="label-lg"
            >
              Location
            </a>
            <Link
              href="/#testimonials"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-gutter-xs"
              data-design-text-token="label-lg"
            >
              Media
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-gutter-xs"
              data-design-text-token="label-lg"
            >
              About
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-gutter-xs"
              data-design-text-token="label-lg"
            >
              Blog
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  const isOfferingsActive = activePage === "coworking" || activePage === "coliving";

  return (
    <header
      ref={menuContainerRef}
      className="sticky top-0 z-30 bg-surface border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-18 py-gutter-md flex items-center justify-between gap-gutter-lg">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center">
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              corporate_fare
            </span>
          </div>
          <div className="flex flex-col">
            <span
              className="font-headline text-title-lg text-on-surface leading-none"
              data-design-text-token="title-lg"
            >
              Flexespaces
            </span>
            <span
              className="font-mono text-mono-sm text-on-surface-variant leading-tight hidden sm:inline"
              data-design-text-token="mono-sm"
            >
              Coworking &amp; Coliving Spaces
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-gutter-lg"
        >
          <Link
            href="/"
            className={
              activePage === "home"
                ? "font-label text-label-lg text-primary border-b-2 border-primary pb-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
            }
            data-design-text-token="label-lg"
          >
            Home
          </Link>
          <Link
            href="/about"
            className={
              activePage === "about"
                ? "font-label text-label-lg text-primary border-b-2 border-primary pb-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
            }
            data-design-text-token="label-lg"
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
                ? "font-label text-label-lg text-primary border-b-2 border-primary pb-gutter-xs inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                : "font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
            }
          >
            <span data-design-text-token="label-lg">Offerings</span>
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              {offeringsOpen ? "expand_less" : "expand_more"}
            </span>
          </button>

          <Link
            href={activePage === "home" ? "#testimonials" : "/#testimonials"}
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
            data-design-text-token="label-lg"
          >
            Media Gallery
          </Link>
          <Link
            href="/blog"
            className={
              activePage === "blog"
                ? "font-label text-label-lg text-primary border-b-2 border-primary pb-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant hover:text-on-surface pb-gutter-xs transition-colors duration-state-change"
            }
            data-design-text-token="label-lg"
          >
            Blog
          </Link>
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-gutter-sm">
          <a
            href="#contact"
            data-component-id="button-primary"
            data-component-type="button"
            data-component-variant="primary"
            className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-md md:px-gutter-lg py-gutter-sm min-h-10 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span
              className="font-label text-label-lg"
              data-design-text-token="label-lg"
            >
              Contact Us
            </span>
          </a>

          {/* Mobile Menu Button */}
          <button
            id="mobile-menu-toggle"
            data-component-id="button-icon"
            data-component-type="button"
            data-component-variant="icon"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline w-10 h-10 transition-colors duration-state-change ease-state-change"
          >
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              menu
            </span>
          </button>
        </div>
      </div>

      {/* Full-Width Offerings Mega Menu */}
      <div
        id="offerings-mega-menu"
        hidden={!offeringsOpen}
        className="hidden lg:block absolute left-0 right-0 top-full w-full bg-surface border-b border-outline z-40"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl grid grid-cols-12 gap-gutter-xl">
          {/* Column 1: Coworking (5 cols) */}
          <div className="col-span-5 flex flex-col justify-between gap-gutter-md pr-gutter-xl border-r border-outline">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-primary"
                    aria-hidden="true"
                  >
                    domain
                  </span>
                  <span
                    className="font-mono text-mono-sm text-primary"
                    data-design-text-token="mono-sm"
                  >
                    COWORKING
                  </span>
                </div>
                <Link
                  href="/coworking"
                  onClick={() => setOfferingsOpen(false)}
                  className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                >
                  <span data-design-text-token="label-md">View All Coworking</span>
                  <span
                    className="material-symbols-outlined text-body-sm"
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
                    activePage === "coworking"
                      ? "flex items-start gap-gutter-md p-gutter-md rounded-sm bg-surface-container-low border border-outline transition-colors duration-state-change"
                      : "flex items-start gap-gutter-md p-gutter-md rounded-sm border border-transparent hover:bg-surface-container-low hover:border-outline transition-colors duration-state-change"
                  }
                >
                  <div className="w-9 h-9 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      desk
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs flex-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span
                        className={
                          activePage === "coworking"
                            ? "font-title text-title-md text-primary"
                            : "font-title text-title-md text-on-surface"
                        }
                        data-design-text-token="title-md"
                      >
                        Flexible Workspaces
                      </span>
                      <span
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        ₹5,500–₹6,500 / SEAT
                      </span>
                    </div>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Flexible Desks (2–20 Seats) &amp; Private Cabins (4–100+ Seats)
                    </span>
                  </div>
                </Link>

                <Link
                  href="/coworking#workspace-types"
                  onClick={() => setOfferingsOpen(false)}
                  className="flex items-start gap-gutter-md p-gutter-md rounded-sm border border-transparent hover:bg-surface-container-low hover:border-outline transition-colors duration-state-change"
                >
                  <div className="w-9 h-9 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      domain
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs flex-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span
                        className="font-title text-title-md text-on-surface"
                        data-design-text-token="title-md"
                      >
                        Dedicated Offices
                      </span>
                      <span
                        className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                        data-design-text-token="mono-sm"
                      >
                        2,000–4,000 SQ. FT.
                      </span>
                    </div>
                    <span
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      Custom full-floor Managed Spaces for enterprise &amp; scaling teams
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-md border-t border-outline">
              <span
                className="font-mono text-mono-sm text-on-surface-variant mr-gutter-xs"
                data-design-text-token="mono-sm"
              >
                GURUGRAM HUBS:
              </span>
              <Link
                href="/coworking#property-sector-32"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-surface-container-low hover:bg-primary-container border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:text-on-primary-container transition-colors duration-state-change"
                data-design-text-token="label-md"
              >
                Sector 32
              </Link>
              <Link
                href="/udyog-vihar"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-surface-container-low hover:bg-primary-container border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:text-on-primary-container transition-colors duration-state-change"
                data-design-text-token="label-md"
              >
                Udyog Vihar
              </Link>
              <Link
                href="/sector-44"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-surface-container-low hover:bg-primary-container border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:text-on-primary-container transition-colors duration-state-change"
                data-design-text-token="label-md"
              >
                Sector 44
              </Link>
            </div>
          </div>

          {/* Column 2: Coliving (4 cols) */}
          <div className="col-span-4 flex flex-col justify-between gap-gutter-md pr-gutter-xl border-r border-outline">
            <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-body-md text-primary"
                  aria-hidden="true"
                >
                  apartment
                </span>
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  COLIVING
                </span>
              </div>
              <Link
                href="/coliving"
                onClick={() => setOfferingsOpen(false)}
                className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
              >
                <span data-design-text-token="label-md">View All Coliving</span>
                <span
                  className="material-symbols-outlined text-body-sm"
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
                  activePage === "coliving"
                    ? "flex items-start gap-gutter-sm p-gutter-sm rounded-sm bg-surface-container-low border border-outline transition-colors duration-state-change"
                    : "flex items-start gap-gutter-sm p-gutter-sm rounded-sm border border-transparent hover:bg-surface-container-low hover:border-outline transition-colors duration-state-change"
                }
              >
                <div className="w-8 h-8 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 mt-0.5">
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    bed
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className={
                      activePage === "coliving"
                        ? "font-title text-title-md text-primary"
                        : "font-title text-title-md text-on-surface"
                    }
                    data-design-text-token="title-md"
                  >
                    Flex Room
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant tabular-nums"
                    data-design-text-token="body-sm"
                  >
                    2–6 Rooms · ₹3,500 / night
                  </span>
                </div>
              </Link>

              <Link
                href="/coliving#stay-formats"
                onClick={() => setOfferingsOpen(false)}
                className="flex items-start gap-gutter-sm p-gutter-sm rounded-sm border border-transparent hover:bg-surface-container-low hover:border-outline transition-colors duration-state-change"
              >
                <div className="w-8 h-8 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 mt-0.5">
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    apartment
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Private Floor
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant tabular-nums"
                    data-design-text-token="body-sm"
                  >
                    3–30 Rooms · Corporate batches
                  </span>
                </div>
              </Link>

              <Link
                href="/coliving#stay-formats"
                onClick={() => setOfferingsOpen(false)}
                className="flex items-start gap-gutter-sm p-gutter-sm rounded-sm border border-transparent hover:bg-surface-container-low hover:border-outline transition-colors duration-state-change"
              >
                <div className="w-8 h-8 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 mt-0.5">
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    home_work
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-title text-title-md text-on-surface"
                    data-design-text-token="title-md"
                  >
                    Guest House
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant tabular-nums"
                    data-design-text-token="body-sm"
                  >
                    160–540 sq. yards · Full building
                  </span>
                </div>
              </Link>
            </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-md border-t border-outline">
              <span
                className="font-mono text-mono-sm text-on-surface-variant mr-gutter-xs"
                data-design-text-token="mono-sm"
              >
                PROPERTY:
              </span>
              <Link
                href="/residences"
                onClick={() => setOfferingsOpen(false)}
                className="inline-flex items-center rounded-full bg-surface-container-low hover:bg-primary-container border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:text-on-primary-container transition-colors duration-state-change"
                data-design-text-token="label-md"
              >
                Flexespaces Residences
              </Link>
            </div>
          </div>

          {/* Column 3: Direct Consultation Card (3 cols) */}
          <div className="col-span-3 bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                ZERO CAPEX · MOVE-IN READY
              </span>
              <h3
                className="font-title text-title-md text-on-surface"
                data-design-text-token="title-md"
              >
                Need help selecting the right workspace or stay?
              </h3>
              <p
                className="font-body text-body-sm text-on-surface-variant"
                data-design-text-token="body-sm"
              >
                Compare seats, private floors, or custom managed suites with our
                Gurugram advisory desk.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <a
                href="#contact"
                onClick={() => setOfferingsOpen(false)}
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="w-full inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-sm min-h-10 transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="font-label text-label-md"
                  data-design-text-token="label-md"
                >
                  Book a Free Tour
                </span>
              </a>
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-mono-sm text-primary hover:text-primary-hover tabular-nums inline-flex items-center justify-center gap-gutter-xs py-gutter-xs"
              >
                <span
                  className="material-symbols-outlined text-body-sm"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span data-design-text-token="mono-sm">+91 98995 57876</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-menu"
        hidden={!mobileMenuOpen}
        className="lg:hidden border-t border-outline bg-surface px-gutter-md py-gutter-md"
      >
        <nav aria-label="Mobile Navigation" className="flex flex-col gap-gutter-sm">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className={
              activePage === "home"
                ? "font-label text-label-lg text-primary py-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant py-gutter-xs"
            }
            data-design-text-token="label-lg"
          >
            Home
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className={
              activePage === "about"
                ? "font-label text-label-lg text-primary py-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant py-gutter-xs"
            }
            data-design-text-token="label-lg"
          >
            About
          </Link>
          <Link
            href="/coworking"
            onClick={() => setMobileMenuOpen(false)}
            className={
              activePage === "coworking"
                ? "font-label text-label-lg text-primary py-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant py-gutter-xs"
            }
            data-design-text-token="label-lg"
          >
            Offerings — Coworking
          </Link>
          <Link
            href="/coliving"
            onClick={() => setMobileMenuOpen(false)}
            className={
              activePage === "coliving"
                ? "font-label text-label-lg text-primary py-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant py-gutter-xs"
            }
            data-design-text-token="label-lg"
          >
            Offerings — Coliving
          </Link>
          <Link
            href={activePage === "home" ? "#testimonials" : "/#testimonials"}
            onClick={() => setMobileMenuOpen(false)}
            className="font-label text-label-lg text-on-surface-variant py-gutter-xs"
            data-design-text-token="label-lg"
          >
            Media Gallery
          </Link>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className={
              activePage === "blog"
                ? "font-label text-label-lg text-primary py-gutter-xs"
                : "font-label text-label-lg text-on-surface-variant py-gutter-xs"
            }
            data-design-text-token="label-lg"
          >
            Blog
          </Link>
        </nav>
      </div>
    </header>
  );
}

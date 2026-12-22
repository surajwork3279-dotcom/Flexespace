"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { InquirySource } from "@/lib/types";
import { InquiryModal } from "./InquiryModal";

export function Footer() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const isAbout = pathname === "/about";
  const isCoworking =
    pathname.startsWith("/coworking") ||
    pathname === "/sector-44" ||
    pathname === "/udyog-vihar";
  const isColiving =
    pathname.startsWith("/coliving") || pathname === "/residences";
  const isBlog = pathname.startsWith("/blog");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<InquirySource>("partner");

  function openInquiryModal(source: InquirySource) {
    setModalSource(source);
    setModalOpen(true);
  }

  return (
    <>
      <footer className="bg-light-surface text-light-on-surface border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin pt-16 pb-24 sm:pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-light-outline-variant">
            {/* Associate With Us */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                ASSOCIATE WITH US
              </h3>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => openInquiryModal("partner")}
                    className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Partner With Us (Landlords &amp; Property Owners)
                  </button>
                </li>
                <li>
                  <Link
                    href="/#contact"
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Channel Partners &amp; Brokers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#contact"
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Enterprise &amp; Bulk Inquiries
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openInquiryModal("careers")}
                    className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Careers
                  </button>
                </li>
              </ul>
            </div>

            {/* Relevant Links */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                RELEVANT LINKS
              </h3>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link
                    href="/"
                    className={
                      isHome
                        ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                        : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    }
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coworking"
                    className={
                      isCoworking
                        ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                        : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    }
                  >
                    Coworking (Sector 32 &amp; Udyog Vihar)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coliving"
                    className={
                      isColiving
                        ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                        : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    }
                  >
                    Coliving
                  </Link>
                </li>
                <li>
                  <Link
                    href={isHome ? "#testimonials" : "/#testimonials"}
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Media Gallery
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs"
                    className={
                      isBlog
                        ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                        : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    }
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className={
                      isAbout
                        ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                        : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    }
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href={isHome ? "#contact" : "/#contact"}
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Other Verticals */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                OTHER VERTICALS
              </h3>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <a
                    href="https://flexettle.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change"
                  >
                    <span>Corporate Real Estate Advisory — Flexettle</span>
                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://flexewealth.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change"
                  >
                    <span>Portfolio Management — Flexewealth</span>
                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                  </a>
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="https://www.linkedin.com/company/flexettle"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  LinkedIn
                </a>
                <a
                  href="https://www.facebook.com/flexettle"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/flexettle"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  Instagram
                </a>
              </div>
            </div>

            {/* Office Addresses */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                OFFICE ADDRESSES
              </h3>
              <div className="flex flex-col gap-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  <strong className="font-semibold text-light-on-surface">
                    Corporate Office:
                  </strong>{" "}
                  1st Floor, Plot No 44, Sector 44, near HUDA City Centre,
                  Gurugram, Haryana, India 122003
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  <strong className="font-semibold text-light-on-surface">
                    Registered Office:
                  </strong>{" "}
                  505, 5th Floor, Eros City Square, Sector 49, Rosewood City,
                  Gurugram, Haryana, India 122018
                </p>
                <a
                  href="https://wa.me/919899557876?text=Hi%20there%2C%20I%20want%20to%20know%20about%20Flexespaces%20coworking%20%26%20coliving%20spaces%20in%20Gurugram!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover hover:underline w-fit"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="pt-8 sm:pr-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-body text-body-sm text-light-on-surface-variant">
            <span>
              © 2026 Flexespaces (A Flexettle Initiative · Gangaur Realtech and
              Relocations Pvt Ltd). All rights reserved.
            </span>
            <div className="flex items-center gap-6 shrink-0">
              <Link
                href="/privacy-policy"
                className="hover:text-light-primary transition-colors duration-state-change"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-and-conditions"
                className="hover:text-light-primary transition-colors duration-state-change"
              >
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <InquiryModal
        open={modalOpen}
        source={modalSource}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DEFAULT_NAVIGATION, DEFAULT_SITE_GLOBAL } from "@/lib/db/cms-seed";
import type {
  InquirySource,
  NavigationSettings,
  SiteGlobalSettings,
} from "@/lib/types";
import { InquiryModal } from "./InquiryModal";

export function Footer({
  navigation = DEFAULT_NAVIGATION,
  siteGlobal = DEFAULT_SITE_GLOBAL,
}: {
  navigation?: NavigationSettings;
  siteGlobal?: SiteGlobalSettings;
}) {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<InquirySource>("partner");

  function openInquiryModal(source: InquirySource) {
    setModalSource(source);
    setModalOpen(true);
  }

  const associateLinks = (navigation.footerAssociateLinks || []).filter(
    (l) => l.enabled,
  );
  const relevantLinks = (navigation.footerRelevantLinks || []).filter(
    (l) => l.enabled,
  );
  const verticalLinks = (navigation.footerVerticalLinks || []).filter(
    (l) => l.enabled,
  );
  const socialLinks = (siteGlobal.socialLinks || []).filter((s) => s.enabled);

  const waNumber =
    (siteGlobal.whatsappTargetNumber || "919899557876").replace(/\D/g, "") ||
    "919899557876";
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    siteGlobal.whatsappDefaultMessage ||
      "Hi there, I want to know about Flexespaces coworking & coliving spaces in Gurugram!",
  )}`;

  function isLinkActive(href: string): boolean {
    if (href === "/") return isHome;
    if (href.startsWith("/#") || href.startsWith("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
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
                {associateLinks.map((item) => (
                  <li key={item.id}>
                    {item.action === "modal_partner" ? (
                      <button
                        type="button"
                        onClick={() => openInquiryModal("partner")}
                        className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                      >
                        {item.label}
                      </button>
                    ) : item.action === "modal_careers" ? (
                      <button
                        type="button"
                        onClick={() => openInquiryModal("careers")}
                        className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Relevant Links */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                RELEVANT LINKS
              </h3>
              <ul className="flex flex-col gap-2.5">
                {relevantLinks.map((item) => {
                  const href =
                    isHome && item.href.startsWith("/#")
                      ? item.href.slice(1)
                      : item.href;
                  const active = isLinkActive(item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={href}
                        className={
                          active
                            ? "font-body text-body-sm text-light-primary transition-colors duration-state-change"
                            : "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                        }
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Other Verticals */}
            <div className="flex flex-col gap-4">
              <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
                OTHER VERTICALS
              </h3>
              <ul className="flex flex-col gap-2.5">
                {verticalLinks.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change"
                    >
                      <span>{item.label}</span>
                      <span
                        className="material-symbols-outlined text-[14px]"
                        aria-hidden="true"
                      >
                        open_in_new
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {socialLinks.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  {socialLinks.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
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
                  {siteGlobal.corporateOfficeAddress}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  <strong className="font-semibold text-light-on-surface">
                    Registered Office:
                  </strong>{" "}
                  {siteGlobal.registeredOfficeAddress}
                </p>
                <a
                  href={waHref}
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
            <span>{siteGlobal.copyrightText}</span>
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

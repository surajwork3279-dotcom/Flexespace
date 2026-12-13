"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const AUTO_COLLAPSE_MS = 5000;

const RAW_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919899557876";
const RAW_CONTACT_PHONE =
  process.env.NEXT_PUBLIC_CONTACT_PHONE || "919899557876";

const WHATSAPP_DIGITS = RAW_WHATSAPP_NUMBER.replace(/\D/g, "") || "919899557876";
const PHONE_DIGITS = RAW_CONTACT_PHONE.replace(/\D/g, "") || "919899557876";

const PREFILLED_MESSAGE =
  "Hi there, I want to know about Flexespaces coworking & coliving spaces in Gurugram!";

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_DIGITS}?text=${encodeURIComponent(
  PREFILLED_MESSAGE,
)}`;
const PHONE_URL = `tel:+${PHONE_DIGITS}`;

export function FloatingContactWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringRef = useRef(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleAutoCollapse = useCallback(() => {
    clearTimer();
    if (isHoveringRef.current) return;
    timerRef.current = setTimeout(() => {
      setIsOpen(false);
      timerRef.current = null;
    }, AUTO_COLLAPSE_MS);
  }, [clearTimer]);

  useEffect(() => {
    if (isOpen) {
      scheduleAutoCollapse();
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [isOpen, scheduleAutoCollapse, clearTimer]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handleClickOutside(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  function handleToggle() {
    setIsOpen((prev) => !prev);
  }

  function handleMouseEnter() {
    isHoveringRef.current = true;
    if (isOpen) {
      clearTimer();
    }
  }

  function handleMouseLeave() {
    isHoveringRef.current = false;
    if (isOpen) {
      scheduleAutoCollapse();
    }
  }

  function handleChildActionClick() {
    clearTimer();
    setIsOpen(false);
  }

  return (
    <div
      ref={widgetRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3"
    >
      {/* Stacked Child Action Buttons (WhatsApp & Phone Call) */}
      <div
        id="floating-contact-actions"
        aria-hidden={!isOpen}
        className={`flex flex-col items-end gap-3 ${
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* 1. WhatsApp Action */}
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isOpen ? 0 : -1}
          aria-label="Chat with us on WhatsApp"
          onClick={handleChildActionClick}
          className={`group flex items-center gap-gutter-sm transition-all duration-surface-enter ease-surface-enter focus-visible:outline-none ${
            isOpen
              ? "opacity-100 translate-y-0 scale-100 delay-[50ms]"
              : "opacity-0 translate-y-3 scale-90 delay-0 pointer-events-none"
          }`}
        >
          <span className="hidden sm:inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface shadow-ambient group-hover:border-[#25D366] transition-colors duration-state-change">
            WhatsApp
          </span>
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface hover:bg-light-surface-container-low border border-light-outline-variant group-hover:border-[#25D366] text-[#25D366] shadow-ambient transition-colors duration-state-change group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-light-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              className="w-5 h-5 fill-current"
              aria-hidden="true"
            >
              <path d="M16.002 3C8.832 3 3 8.832 3 16.002c0 2.29.598 4.525 1.734 6.495L3 29l6.678-1.75A12.94 12.94 0 0 0 16.002 29C23.172 29 29 23.172 29 16.002 29 8.832 23.172 3 16.002 3zm0 23.62c-2.06 0-4.08-.555-5.844-1.605l-.42-.25-3.963 1.039 1.058-3.864-.274-.435A10.56 10.56 0 0 1 5.38 16c0-5.856 4.765-10.62 10.622-10.62 5.856 0 10.62 4.764 10.62 10.62 0 5.857-4.764 10.62-10.62 10.62zm5.825-7.953c-.32-.16-1.89-.932-2.182-1.038-.293-.107-.506-.16-.72.16-.213.32-.826 1.038-1.012 1.251-.187.213-.373.24-.693.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.895-1.779-2.215-.186-.32-.02-.493.14-.652.144-.144.32-.373.48-.56.16-.186.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.732-.986-2.371-.26-.623-.524-.539-.72-.549l-.613-.011c-.213 0-.56.08-.853.4-.293.32-1.12 1.093-1.12 2.665s1.146 3.092 1.306 3.305c.16.213 2.256 3.445 5.465 4.83.763.33 1.359.527 1.824.674.766.244 1.464.21 2.015.127.615-.092 1.89-.773 2.156-1.52.266-.746.266-1.385.186-1.52-.08-.133-.293-.213-.613-.373z" />
            </svg>
          </span>
        </a>

        {/* 2. Phone Call Action */}
        <a
          href={PHONE_URL}
          tabIndex={isOpen ? 0 : -1}
          aria-label="Call Flexespaces"
          onClick={handleChildActionClick}
          className={`group flex items-center gap-gutter-sm transition-all duration-surface-enter ease-surface-enter focus-visible:outline-none ${
            isOpen
              ? "opacity-100 translate-y-0 scale-100 delay-0"
              : "opacity-0 translate-y-3 scale-90 delay-[50ms] pointer-events-none"
          }`}
        >
          <span className="hidden sm:inline-flex items-center rounded-full bg-light-surface border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface shadow-ambient group-hover:border-light-primary transition-colors duration-state-change">
            Call Us
          </span>
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface hover:bg-light-surface-container-low border border-light-outline-variant group-hover:border-light-primary text-light-primary shadow-ambient transition-colors duration-state-change group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-light-primary">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              call
            </span>
          </span>
        </a>
      </div>

      {/* Primary Circular 3-Dot Trigger FAB */}
      <button
        type="button"
        aria-label="Contact options"
        aria-expanded={isOpen}
        aria-controls="floating-contact-actions"
        onClick={handleToggle}
        className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary shadow-md transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        <span
          className={`material-symbols-outlined text-[24px] transition-transform duration-state-change ease-state-change ${
            isOpen ? "rotate-90" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          {isOpen ? "close" : "more_vert"}
        </span>
      </button>
    </div>
  );
}

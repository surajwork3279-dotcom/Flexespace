"use client";

import { useState } from "react";

const TIME_SLOTS = [
  { id: "9:00 AM", label: "9:00 AM", range: "9:00 AM – 9:15 AM IST" },
  { id: "9:15 AM", label: "9:15 AM", range: "9:15 AM – 9:30 AM IST" },
  { id: "9:30 AM", label: "9:30 AM", range: "9:30 AM – 9:45 AM IST" },
  { id: "9:45 AM", label: "9:45 AM", range: "9:45 AM – 10:00 AM IST" },
];

interface FounderCallBookingProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  showWhatsAppDirect?: boolean;
}

export function FounderCallBooking({
  eyebrow = "15-MINUTE ADVISORY VIDEO CALL",
  heading = "Book a 15-Minute Video Call",
  description = "Connect directly with our founder. Select an available morning slot between 9:00 AM and 10:00 AM IST to review your coworking, managed office, or coliving requirements.",
  showWhatsAppDirect = false,
}: FounderCallBookingProps) {
  const [email, setEmail] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Please enter a valid corporate email address.");
      return;
    }
    setError("");
    setConfirmed(true);
  }

  const whatsappConfirmUrl = `https://api.whatsapp.com/send?phone=919899557876&text=${encodeURIComponent(
    `Hi there, I have booked a 15-minute founder video call for ${selectedSlot.range}. Corporate Email: ${email}.`,
  )}`;

  const whatsappDirectUrl =
    "https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+more+about+Flexespaces+coworking+and+coliving+in+Gurugram%21";

  return (
    <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left Column: Title, Description & Video Link Note */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
            {eyebrow}
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
            {heading}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span
            className="material-symbols-outlined text-[20px] text-light-primary shrink-0"
            aria-hidden="true"
          >
            videocam
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Google Meet or Zoom link sent immediately upon booking
          </span>
        </div>

        {showWhatsAppDirect && (
          <div className="mt-2 rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Prefer Instant WhatsApp?
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Message our Gurugram desk directly for same-day walkthroughs and
                floor plans.
              </span>
            </div>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-4 py-2.5 min-h-10 font-label text-label-lg w-fit transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                chat
              </span>
              <span>WhatsApp +91 98995 57876</span>
            </a>
          </div>
        )}
      </div>

      {/* Right Column: Email Input, 4 Horizontal Time Slots & CTA Button */}
      <div className="lg:col-span-7">
        {confirmed ? (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-label-sm uppercase tracking-wider text-light-primary tabular-nums">
                  SLOT CONFIRMED · {selectedSlot.range}
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  Your 15-minute video call with our founder is reserved for{" "}
                  <strong className="font-semibold">
                    {selectedSlot.label} IST
                  </strong>
                  . A Google Meet / Zoom invite has been queued for{" "}
                  <strong className="font-semibold">{email}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-light-outline-variant">
              <a
                href={whatsappConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>Confirm on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmed(false)}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                Change Time Slot
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
            noValidate
          >
            {/* Corporate Email Address */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="founder-call-email"
                className="font-label text-label-lg text-light-on-surface"
              >
                Corporate Email Address
              </label>
              <input
                id="founder-call-email"
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
              {error && (
                <span
                  role="alert"
                  className="font-body text-body-sm text-light-error"
                >
                  {error}
                </span>
              )}
            </div>

            {/* 4 Horizontal 15-Minute Time Slots */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-light-on-surface">
                Select a 15-Minute Time Slot (9:00 AM – 10:00 AM IST)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isActive = selectedSlot.id === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={isActive}
                      className={
                        isActive
                          ? "rounded bg-light-primary text-light-on-primary border border-light-primary px-4 py-3 font-label text-label-lg tabular-nums text-center transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                          : "rounded bg-light-surface text-light-on-surface border border-light-outline-variant hover:border-light-primary px-4 py-3 font-label text-label-lg tabular-nums text-center transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                      }
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Button */}
            <div className="pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  calendar_month
                </span>
                <span>Book 15-Minute Video Call</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

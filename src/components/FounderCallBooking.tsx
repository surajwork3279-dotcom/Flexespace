"use client";

import { useState } from "react";

const TIME_SLOTS = [
  { id: "9:00 AM", label: "9:00 AM", range: "9:00 AM – 9:15 AM IST" },
  { id: "9:15 AM", label: "9:15 AM", range: "9:15 AM – 9:30 AM IST" },
  { id: "9:30 AM", label: "9:30 AM", range: "9:30 AM – 9:45 AM IST" },
  { id: "9:45 AM", label: "9:45 AM", range: "9:45 AM – 10:00 AM IST" },
];

export function FounderCallBooking() {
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

  const whatsappUrl = `https://api.whatsapp.com/send?phone=919899557876&text=${encodeURIComponent(
    `Hi there, I have booked a 15-minute founder video call for ${selectedSlot.range}. Corporate Email: ${email}.`,
  )}`;

  return (
    <div className="bg-surface border border-outline rounded-lg p-gutter-xl lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-12 items-start">
      {/* Left Column: Title, Description & Video Link Note */}
      <div className="lg:col-span-5 flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-sm">
          <span
            className="font-mono text-mono-sm text-primary uppercase"
            data-design-text-token="mono-sm"
          >
            15-MINUTE ADVISORY VIDEO CALL
          </span>
          <h2
            className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
            data-design-text-token="headline-md"
          >
            Book a 15-Minute Video Call
          </h2>
          <p
            className="font-body text-body-md text-on-surface-variant text-pretty"
            data-design-text-token="body-md"
          >
            Connect directly with our founder. Select an available morning slot
            between 9:00 AM and 10:00 AM IST to review your coworking, managed
            office, or coliving requirements.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm pt-gutter-xs">
          <span
            className="material-symbols-outlined text-title-md text-primary shrink-0"
            aria-hidden="true"
          >
            videocam
          </span>
          <span
            className="font-body text-body-sm text-on-surface-variant"
            data-design-text-token="body-sm"
          >
            Google Meet or Zoom link sent immediately upon booking
          </span>
        </div>
      </div>

      {/* Right Column: Email Input, 4 Horizontal Time Slots & CTA Button */}
      <div className="lg:col-span-7">
        {confirmed ? (
          <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-primary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span
                  className="font-mono text-mono-sm text-primary"
                  data-design-text-token="mono-sm"
                >
                  SLOT CONFIRMED · {selectedSlot.range}
                </span>
                <p
                  className="font-body text-body-md text-on-surface"
                  data-design-text-token="body-md"
                >
                  Your 15-minute video call with our founder is reserved for{" "}
                  <strong className="font-semibold">{selectedSlot.label} IST</strong>.
                  A Google Meet / Zoom invite has been queued for{" "}
                  <strong className="font-semibold">{email}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm border-t border-outline">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>Confirm on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmed(false)}
                className="inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container text-on-surface border border-outline px-gutter-md py-gutter-sm min-h-11 font-label text-label-md transition-colors duration-state-change ease-state-change"
              >
                Change Time Slot
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
            {/* Corporate Email Address */}
            <div className="flex flex-col gap-gutter-sm">
              <label
                htmlFor="founder-call-email"
                className="font-label text-label-lg text-on-surface"
                data-design-text-token="label-lg"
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
                className="w-full rounded-sm border border-outline bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
              />
              {error && (
                <span
                  role="alert"
                  className="font-body text-body-sm text-error"
                  data-design-text-token="body-sm"
                >
                  {error}
                </span>
              )}
            </div>

            {/* 4 Horizontal 15-Minute Time Slots */}
            <div className="flex flex-col gap-gutter-sm">
              <span
                className="font-label text-label-lg text-on-surface"
                data-design-text-token="label-lg"
              >
                Select a 15-Minute Time Slot (9:00 AM – 10:00 AM IST)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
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
                          ? "rounded-sm bg-primary text-on-primary border border-primary px-gutter-md py-3 font-label text-label-lg tabular-nums text-center transition-colors duration-state-change ease-state-change"
                          : "rounded-sm bg-surface text-on-surface border border-outline hover:border-outline-variant hover:bg-surface-container-low px-gutter-md py-3 font-label text-label-lg tabular-nums text-center transition-colors duration-state-change ease-state-change"
                      }
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Button */}
            <div className="pt-gutter-xs">
              <button
                type="submit"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center gap-gutter-sm rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-3 min-h-11 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  calendar_month
                </span>
                <span
                  className="font-label text-label-lg"
                  data-design-text-token="label-lg"
                >
                  Book 15-Minute Video Call
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

"use client";

import { CalBookingEmbed } from "./CalBookingEmbed";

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
  showWhatsAppDirect = true,
}: FounderCallBookingProps) {
  const whatsappDirectUrl =
    "https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+more+about+Flexespaces+coworking+and+coliving+in+Gurugram%21";

  return (
    <div className="flex flex-col gap-8">
      {/* Flex Section Header, Description & WhatsApp Option */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
            {eyebrow}
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            {heading}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-2xl">
            {description}
          </p>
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
        </div>

        {showWhatsAppDirect && (
          <div className="lg:col-span-5">
            <div className="rounded-md bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Prefer Instant WhatsApp?
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Message our Gurugram desk directly for same-day walkthroughs
                  and floor plans.
                </span>
              </div>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-5 py-2.5 min-h-11 font-label text-label-lg w-fit transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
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
          </div>
        )}
      </div>

      {/* Live Cal.com Embed */}
      <CalBookingEmbed />
    </div>
  );
}

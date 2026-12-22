"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    id: "faq-1",
    question:
      "Q1: How is Flexespaces different from a traditional commercial office lease in Gurugram?",
    answer:
      "Traditional bare-shell leases lock capital into 6-month security deposits, interior fit-outs, IT cabling, and multi-year lock-ins. Flexespaces delivers 100% move-in ready desks, acoustic private cabins, and 2,000–4,000 sq. ft. custom managed floors with zero CapEx, dual-ISP fiber, 100% power backup, and one predictable GST invoice.",
  },
  {
    id: "faq-2",
    question:
      "Q2: What workspace formats and team sizes do you support across Sector 32 and Udyog Vihar?",
    answer:
      "We accommodate everything from 2–20 Flexible Desks for agile startups and MSMEs, to enclosed 4–250+ seat Private Cabins for scaling SMEs and departments, up to full 2,000–4,000 sq. ft. Dedicated Managed Offices tailored for enterprise headquarters.",
  },
  {
    id: "faq-3",
    question:
      "Q3: Are Flexespaces Residences located in the same building as your coworking spaces?",
    answer:
      "No. Flexespaces Residences is a completely separate, quiet residential property in Sushant Lok Phase I (near IFFCO Chowk Metro Station & Sector 44), giving visiting founders, relocating cohorts, and MNC leadership peaceful residential comfort minutes from our commercial hubs.",
  },
  {
    id: "faq-4",
    question:
      "Q4: What is included in the monthly pricing and how does GST billing work?",
    answer:
      "Every coworking seat and coliving stay bundles high-speed fiber Wi-Fi, 100% DG power backup, HVAC, biometric security, daily housekeeping, and front-desk/caretaker support into a single consolidated GST-compliant monthly corporate invoice—eliminating fragmented vendor or hotel bills.",
  },
  {
    id: "faq-5",
    question:
      "Q5: How quickly can our team move into a private cabin, managed office, or corporate coliving floor?",
    answer:
      "Plug-and-play desks, existing private cabins, and furnished Flex Rooms or Private Floors can be activated within 24 to 72 hours after agreement sign-off. Custom-branded 2,000–4,000 sq. ft. managed floor layouts are tailored rapidly to match your expansion timeline.",
  },
];

export function HomeFaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section
      id="faq"
      className="bg-light-surface-container-low border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              CLARITY &amp; GOVERNANCE
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant divide-y divide-light-outline-variant overflow-hidden">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="flex flex-col">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() =>
                      setOpenId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="group w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-light-surface-container-low/60 transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
                  >
                    <span className="font-title text-title-md text-light-on-surface">
                      {item.question}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded shrink-0 transition-colors duration-state-change ${
                        isOpen
                          ? "bg-light-primary-container text-light-primary"
                          : "text-light-on-surface-variant group-hover:bg-light-primary-container group-hover:text-light-primary"
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] transition-transform duration-state-change ${
                          isOpen ? "rotate-180" : "rotate-0"
                        }`}
                      >
                        expand_more
                      </span>
                    </span>
                  </button>

                  <div
                    id={`${item.id}-panel`}
                    hidden={!isOpen}
                    className="px-6 pb-5 pt-0"
                  >
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {item.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

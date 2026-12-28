"use client";

import { useState } from "react";
import type { FaqItem } from "@/lib/types";

interface FaqAccordionBlockProps {
  id?: string;
  eyebrow?: string;
  heading?: string;
  items: FaqItem[];
  background?: "white" | "slate";
}

export function FaqAccordionBlock({
  id = "faq",
  eyebrow = "CLARITY & GOVERNANCE",
  heading = "Frequently Asked Questions",
  items,
  background = "slate",
}: FaqAccordionBlockProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (!items || items.length === 0) return null;

  const bgClass =
    background === "white" ? "bg-light-surface" : "bg-light-surface-container-low";

  return (
    <section
      id={id}
      className={`${bgClass} border-b border-light-outline-variant`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            {eyebrow && (
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                {eyebrow}
              </span>
            )}
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {heading}
            </h2>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant divide-y divide-light-outline-variant overflow-hidden">
            {items.map((item) => {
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
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty whitespace-pre-line">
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

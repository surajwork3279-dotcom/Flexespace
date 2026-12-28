"use client";

import { useRef } from "react";
import type { TestimonialItem } from "@/lib/types";

interface TestimonialsCarouselBlockProps {
  id?: string;
  eyebrow?: string;
  heading?: string;
  items: TestimonialItem[];
  background?: "white" | "slate";
}

export function TestimonialsCarouselBlock({
  id = "testimonials",
  eyebrow = "Client Stories",
  heading = "Trusted Across Gurugram Workspaces & Stays",
  items,
  background = "slate",
}: TestimonialsCarouselBlockProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (!items || items.length === 0) return null;

  function scrollByCard(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: "smooth" });
  }

  const bgClass =
    background === "white" ? "bg-light-surface" : "bg-light-surface-container-low";

  return (
    <section
      id={id}
      className={`${bgClass} border-b border-light-outline-variant`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            {eyebrow && (
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                {eyebrow}
              </span>
            )}
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {heading}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll testimonials left"
              className="w-10 h-10 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary text-light-on-surface flex items-center justify-center transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll testimonials right"
              className="w-10 h-10 rounded bg-light-surface border border-light-outline-variant hover:border-light-primary hover:text-light-primary text-light-on-surface flex items-center justify-center transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
        >
          {items.map((item) => (
            <article
              key={item.id}
              className="w-[310px] sm:w-[360px] shrink-0 snap-start bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="material-symbols-outlined text-[24px] text-light-primary"
                    aria-hidden="true"
                  >
                    format_quote
                  </span>
                  {item.tag && (
                    <span className="font-mono text-label-sm font-semibold text-light-primary tabular-nums">
                      {item.tag}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {item.quote}
                </p>
              </div>
              <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-0.5">
                <span className="font-title text-title-md text-light-on-surface">
                  {item.author}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {item.role}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

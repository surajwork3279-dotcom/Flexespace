"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BlogPost } from "@/lib/types";

interface BlogCarouselProps {
  posts: BlogPost[];
}

export function BlogCarousel({ posts }: BlogCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(posts.length > 3);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons, posts.length]);

  function scrollByCard(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector("article");
    const step = firstCard
      ? firstCard.getBoundingClientRect().width + 24
      : el.clientWidth * 0.85;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <div
      className="flex items-center gap-gutter-md"
      aria-label="Flexespaces blog articles carousel"
    >
      {/* Left Arrow Button */}
      <button
        type="button"
        aria-label="Previous blog posts"
        disabled={!canScrollLeft}
        onClick={() => scrollByCard(-1)}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface hover:bg-surface-container-low text-on-surface hover:text-primary border border-outline hover:border-primary disabled:opacity-35 disabled:hover:border-outline disabled:hover:text-on-surface disabled:cursor-not-allowed shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <span
          className="material-symbols-outlined text-title-lg"
          aria-hidden="true"
        >
          chevron_left
        </span>
      </button>

      {/* Scrollable Contained Card Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        className="flex-1 flex items-stretch gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar"
      >
        {posts.map((post) => (
          <article
            key={post.id}
            data-component-id="card-action"
            data-component-type="card"
            data-component-variant="action"
            className="w-full md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] shrink-0 snap-start bg-surface-container-low border border-outline rounded-lg overflow-hidden flex flex-col justify-between"
          >
            <div>
              <Link
                href={`/blog/${post.slug}`}
                className="block overflow-hidden border-b border-outline"
              >
                <img
                  src={post.image || "/images/hero-coworking.jpg"}
                  alt={post.imageAlt || post.title}
                  className="w-full h-48 object-cover block"
                />
              </Link>
              <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                    data-design-text-token="mono-sm"
                  >
                    {post.category}
                  </span>
                  <span
                    className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                    data-design-text-token="mono-sm"
                  >
                    {post.readTime}
                  </span>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-title text-title-lg text-on-surface hover:text-primary transition-colors duration-state-change text-balance"
                  data-design-text-token="title-lg"
                >
                  {post.title}
                </Link>
                <p
                  className="font-body text-body-sm text-on-surface-variant text-pretty"
                  data-design-text-token="body-sm"
                >
                  {post.excerpt}
                </p>
              </div>
            </div>
            <footer className="px-gutter-lg py-gutter-md bg-surface border-t border-outline flex items-center justify-between gap-gutter-sm">
              <span
                className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                data-design-text-token="mono-sm"
              >
                {post.date}
              </span>
              <Link
                href={`/blog/${post.slug}`}
                className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
              >
                <span data-design-text-token="label-md">Read Article</span>
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </footer>
          </article>
        ))}
      </div>

      {/* Right Arrow Button */}
      <button
        type="button"
        aria-label="Next blog posts"
        disabled={!canScrollRight}
        onClick={() => scrollByCard(1)}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface hover:bg-surface-container-low text-on-surface hover:text-primary border border-outline hover:border-primary disabled:opacity-35 disabled:hover:border-outline disabled:hover:text-on-surface disabled:cursor-not-allowed shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <span
          className="material-symbols-outlined text-title-lg"
          aria-hidden="true"
        >
          chevron_right
        </span>
      </button>
    </div>
  );
}

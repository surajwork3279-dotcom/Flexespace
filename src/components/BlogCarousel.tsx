"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatBlogDate } from "@/lib/date";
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
      className="flex items-center gap-4"
      aria-label="Flexespaces blog articles carousel"
    >
      {/* Left Arrow Button */}
      <button
        type="button"
        aria-label="Previous blog posts"
        disabled={!canScrollLeft}
        onClick={() => scrollByCard(-1)}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface hover:bg-light-surface-container-low text-light-on-surface hover:text-light-primary border border-light-outline-variant hover:border-light-primary disabled:opacity-35 disabled:hover:border-light-outline-variant disabled:hover:text-light-on-surface disabled:cursor-not-allowed shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        <span
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          chevron_left
        </span>
      </button>

      {/* Scrollable Contained Card Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        className="flex-1 flex items-stretch gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar"
      >
        {posts.map((post) => (
          <article
            key={post.id}
            className="w-full md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] shrink-0 snap-start bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-state-change"
          >
            <div>
              <Link
                href={`/blogs/${post.slug}`}
                className="block overflow-hidden border-b border-light-outline-variant"
              >
                <img
                  src={post.image || "/images/hero-coworking.jpg"}
                  alt={post.imageAlt || post.title}
                  width={1344}
                  height={756}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-48 object-cover block"
                />
              </Link>
              <div className="p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                    {post.category}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {post.readTime}
                  </span>
                </div>
                <Link
                  href={`/blogs/${post.slug}`}
                  className="font-title text-title-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change text-balance"
                >
                  {post.title}
                </Link>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {post.excerpt}
                </p>
              </div>
            </div>
            <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
              <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                {formatBlogDate(post.date)}
              </span>
              <Link
                href={`/blogs/${post.slug}`}
                className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
              >
                <span>Read Article</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Right Arrow Button */}
      <button
        type="button"
        aria-label="Next blog posts"
        disabled={!canScrollRight}
        onClick={() => scrollByCard(1)}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface hover:bg-light-surface-container-low text-light-on-surface hover:text-light-primary border border-light-outline-variant hover:border-light-primary disabled:opacity-35 disabled:hover:border-light-outline-variant disabled:hover:text-light-on-surface disabled:cursor-not-allowed shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        <span
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          chevron_right
        </span>
      </button>
    </div>
  );
}

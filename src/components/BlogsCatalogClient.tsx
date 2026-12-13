"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatBlogDate } from "@/lib/date";
import type { BlogPost } from "@/lib/types";

interface BlogsCatalogClientProps {
  posts: BlogPost[];
}

type FilterOption = {
  id: string;
  label: string;
  matches: (post: BlogPost) => boolean;
};

const CORE_FILTERS: FilterOption[] = [
  {
    id: "all",
    label: "All Topics",
    matches: () => true,
  },
  {
    id: "coworking",
    label: "Coworking",
    matches: (post) => {
      const haystack = `${post.category} ${post.title} ${post.excerpt} ${(post.tags || []).join(" ")}`.toLowerCase();
      return (
        haystack.includes("coworking") ||
        haystack.includes("managed office") ||
        haystack.includes("cabin") ||
        haystack.includes("desk") ||
        haystack.includes("infrastructure") ||
        haystack.includes("startup")
      );
    },
  },
  {
    id: "coliving",
    label: "Coliving",
    matches: (post) => {
      const haystack = `${post.category} ${post.title} ${post.excerpt} ${(post.tags || []).join(" ")}`.toLowerCase();
      return (
        haystack.includes("coliving") ||
        haystack.includes("residence") ||
        haystack.includes("guest house") ||
        haystack.includes("private floor")
      );
    },
  },
  {
    id: "gurugram-hubs",
    label: "Gurugram Hubs",
    matches: (post) => {
      const haystack = `${post.category} ${post.title} ${post.excerpt} ${(post.tags || []).join(" ")}`.toLowerCase();
      return (
        haystack.includes("location") ||
        haystack.includes("sector 44") ||
        haystack.includes("udyog vihar") ||
        haystack.includes("sector 32") ||
        haystack.includes("gurugram")
      );
    },
  },
];

export function BlogsCatalogClient({ posts }: BlogsCatalogClientProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filterOptions = useMemo(() => {
    const knownCoreLabels = new Set(
      CORE_FILTERS.map((f) => f.label.toLowerCase()),
    );
    const extraCategories: FilterOption[] = [];
    const seen = new Set<string>();

    for (const post of posts) {
      const rawCat = (post.category || "").trim();
      const lower = rawCat.toLowerCase();
      if (!rawCat || knownCoreLabels.has(lower) || seen.has(lower)) continue;
      // Add custom admin-created categories that aren't the default 5 editorial tags
      if (
        ![
          "managed offices",
          "corporate coliving",
          "location strategy",
          "infrastructure",
          "startup playbook",
        ].includes(lower)
      ) {
        seen.add(lower);
        extraCategories.push({
          id: `cat-${lower}`,
          label: rawCat
            .toLowerCase()
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          matches: (p) => (p.category || "").trim().toLowerCase() === lower,
        });
      }
    }

    return [...CORE_FILTERS, ...extraCategories];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const selectedOption =
      filterOptions.find((f) => f.id === activeFilter) || filterOptions[0];
    const q = searchQuery.trim().toLowerCase();

    return posts.filter((post) => {
      if (!selectedOption.matches(post)) return false;
      if (!q) return true;
      const searchable = [
        post.title,
        post.excerpt,
        post.category,
        post.author,
        ...(post.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [posts, activeFilter, searchQuery, filterOptions]);

  const hasActiveFilters =
    activeFilter !== "all" || searchQuery.trim().length > 0;

  function resetFilters() {
    setActiveFilter("all");
    setSearchQuery("");
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Search + Interactive Topic Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter articles by topic"
          className="flex flex-wrap items-center gap-2"
        >
          {filterOptions.map((option) => {
            const isSelected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(option.id)}
                className={
                  isSelected
                    ? "inline-flex items-center px-4 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-primary font-label text-label-md transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                    : "inline-flex items-center px-4 py-2 rounded-full bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary hover:text-light-primary font-label text-label-md transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Live Search Input */}
        <div className="relative w-full lg:w-80">
          <span
            className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, hubs, topics..."
            aria-label="Search Flexespaces Journal articles"
            className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
          />
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant tabular-nums">
          SHOWING {filteredPosts.length} OF {posts.length} ARTICLES
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              restart_alt
            </span>
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Articles Grid or Empty State */}
      {filteredPosts.length === 0 ? (
        <div className="bg-light-surface border border-light-outline-variant rounded-lg p-8 md:p-12 text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[24px]"
              aria-hidden="true"
            >
              article
            </span>
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              No matching articles found
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Try adjusting your search keywords or switching back to all
              Flexespaces Journal topics.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change"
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
                    className="w-full h-52 object-cover block"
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

                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-title text-title-lg text-light-on-surface text-balance">
                      <Link
                        href={`/blogs/${post.slug}`}
                        className="hover:text-light-primary transition-colors duration-state-change"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-light-on-surface">
                    {post.author}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {formatBlogDate(post.date)}
                  </span>
                </div>
                <Link
                  href={`/blogs/${post.slug}`}
                  className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change shrink-0"
                >
                  <span>Read More</span>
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
      )}
    </div>
  );
}

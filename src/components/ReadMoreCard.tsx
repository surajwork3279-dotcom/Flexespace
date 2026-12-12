"use client";

import { useState } from "react";

interface ReadMoreCardProps {
  id: string;
  icon: string;
  badge: string;
  eyebrow: string;
  title: string;
  summary: string;
  detailHeading: string;
  detailBody: string;
  bestFor: string[];
}

export function ReadMoreCard({
  id,
  icon,
  badge,
  eyebrow,
  title,
  summary,
  detailHeading,
  detailBody,
  bestFor,
}: ReadMoreCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-title-lg"
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>
        <span
          className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-sm py-gutter-xs font-mono text-mono-sm text-primary tabular-nums"
          data-design-text-token="mono-sm"
        >
          {badge}
        </span>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <span
          className="font-mono text-mono-sm text-on-surface-variant"
          data-design-text-token="mono-sm"
        >
          {eyebrow}
        </span>
        <h3
          className="font-title text-title-lg text-on-surface"
          data-design-text-token="title-lg"
        >
          {title}
        </h3>
        <p
          className="font-body text-body-md text-on-surface-variant"
          data-design-text-token="body-md"
        >
          {summary}
        </p>
      </div>

      {/* Collapsible Read More Content */}
      <div
        id={id}
        hidden={!expanded}
        className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs"
      >
        <span
          className="font-label text-label-md text-on-surface"
          data-design-text-token="label-md"
        >
          {detailHeading}
        </span>
        <p
          className="font-body text-body-sm text-on-surface-variant"
          data-design-text-token="body-sm"
        >
          {detailBody}
        </p>
      </div>

      <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <span
            className="font-mono text-mono-sm text-on-surface-variant mr-gutter-xs"
            data-design-text-token="mono-sm"
          >
            BEST FOR:
          </span>
          {bestFor.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-surface-container-low border border-outline px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
              data-design-text-token="label-md"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="read-more-btn inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-primary-hover w-fit transition-colors duration-state-change"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span className="btn-text" data-design-text-token="label-md">
            {expanded ? "Read Less" : "Read More"}
          </span>
          <span
            className="material-symbols-outlined text-body-md btn-icon"
            aria-hidden="true"
          >
            {expanded ? "expand_less" : "expand_more"}
          </span>
        </button>
      </div>
    </article>
  );
}

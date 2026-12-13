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
    <article className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
          {badge}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
          {eyebrow}
        </span>
        <h3 className="font-title text-title-lg text-light-on-surface">
          {title}
        </h3>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {summary}
        </p>
      </div>

      {/* Collapsible Read More Content */}
      <div
        id={id}
        hidden={!expanded}
        className="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5"
      >
        <span className="font-label text-label-md text-light-on-surface">
          {detailHeading}
        </span>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {detailBody}
        </p>
      </div>

      <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3 mt-auto">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant mr-1">
            Best for:
          </span>
          {bestFor.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit transition-colors duration-state-change"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span>{expanded ? "Read Less" : "Read More"}</span>
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            {expanded ? "expand_less" : "expand_more"}
          </span>
        </button>
      </div>
    </article>
  );
}

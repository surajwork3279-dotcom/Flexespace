import Link from "next/link";
import { FounderCallBooking } from "@/components/FounderCallBooking";
import { RichInlineText } from "@/components/RichInlineText";
import type { FaqItem, PageSection, TestimonialItem } from "@/lib/types";
import { FaqAccordionBlock } from "./FaqAccordionBlock";
import { TestimonialsCarouselBlock } from "./TestimonialsCarouselBlock";

interface PageBuilderRendererProps {
  sections: PageSection[];
  globalTestimonials?: TestimonialItem[];
  globalFaqs?: FaqItem[];
}

function ActionButton({
  label,
  href,
  variant = "primary",
}: {
  label?: string;
  href?: string;
  variant?: "primary" | "secondary";
}) {
  if (!label?.trim() || !href?.trim()) return null;
  const cls =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change"
      : "inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change";

  const isExternal = /^https?:\/\//i.test(href);
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        <span>{label}</span>
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      <span>{label}</span>
    </Link>
  );
}

export function PageBuilderRenderer({
  sections,
  globalTestimonials = [],
  globalFaqs = [],
}: PageBuilderRendererProps) {
  const visibleSections = (sections || []).filter((s) => s.visible !== false);
  if (visibleSections.length === 0) return null;

  return (
    <>
      {visibleSections.map((section) => {
        const bgClass =
          section.background === "slate"
            ? "bg-light-surface-container-low"
            : "bg-light-surface";

        if (section.type === "banner") {
          const HeadingTag = section.headingLevel === 2 ? "h2" : "h1";
          const isCenter = section.align === "center";
          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
                <div
                  className={
                    isCenter
                      ? "max-w-3xl mx-auto text-center flex flex-col items-center gap-4"
                      : "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  }
                >
                  <div
                    className={
                      isCenter
                        ? "flex flex-col items-center gap-4"
                        : `${section.imageUrl ? "lg:col-span-7" : "lg:col-span-9"} flex flex-col items-start gap-4`
                    }
                  >
                    {section.eyebrow && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                        {section.eyebrow}
                      </span>
                    )}
                    <HeadingTag className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                      {section.heading}
                    </HeadingTag>
                    {section.subheading && (
                      <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl">
                        <RichInlineText text={section.subheading} />
                      </p>
                    )}
                    {(section.primaryCtaLabel || section.secondaryCtaLabel) && (
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <ActionButton
                          label={section.primaryCtaLabel}
                          href={section.primaryCtaHref}
                          variant="primary"
                        />
                        <ActionButton
                          label={section.secondaryCtaLabel}
                          href={section.secondaryCtaHref}
                          variant="secondary"
                        />
                      </div>
                    )}
                  </div>

                  {section.imageUrl && (
                    <figure
                      className={
                        isCenter
                          ? "w-full mt-4 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface"
                          : "lg:col-span-5 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface"
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={section.imageUrl}
                        alt={section.imageAlt || section.heading}
                        className="w-full h-72 md:h-80 object-cover block"
                      />
                      {section.imageCaption && (
                        <figcaption className="px-4 py-2.5 bg-light-surface-container-low border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                          {section.imageCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              </div>
            </section>
          );
        }

        if (section.type === "text_image") {
          const HeadingTag = section.headingLevel === 3 ? "h3" : "h2";
          const mediaLeft = section.mediaPosition === "left";
          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div
                  className={`lg:col-span-6 flex flex-col items-start gap-4 ${mediaLeft ? "lg:order-2" : "lg:order-1"}`}
                >
                  {section.eyebrow && (
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      {section.eyebrow}
                    </span>
                  )}
                  <HeadingTag className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                    {section.heading}
                  </HeadingTag>
                  {section.body && (
                    <div className="font-body text-body-md text-light-on-surface-variant space-y-3 text-pretty">
                      {section.body
                        .split(/\n{2,}/)
                        .filter(Boolean)
                        .map((para, i) => (
                          <p key={i}>
                            <RichInlineText text={para} />
                          </p>
                        ))}
                    </div>
                  )}
                  {section.bullets?.length > 0 && (
                    <ul className="flex flex-col gap-2 pt-1">
                      {section.bullets.filter(Boolean).map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface-variant"
                        >
                          <span
                            className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            check_circle
                          </span>
                          <span>
                            <RichInlineText text={b} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="pt-2">
                    <ActionButton
                      label={section.ctaLabel}
                      href={section.ctaHref}
                      variant="primary"
                    />
                  </div>
                </div>

                {section.imageUrl && (
                  <figure
                    className={`lg:col-span-6 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface ${mediaLeft ? "lg:order-1" : "lg:order-2"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={section.imageUrl}
                      alt={section.imageAlt || section.heading}
                      loading="lazy"
                      className="w-full h-72 md:h-96 object-cover block"
                    />
                    {section.imageCaption && (
                      <figcaption className="px-4 py-2.5 bg-light-surface-container-low border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                        {section.imageCaption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>
            </section>
          );
        }

        if (section.type === "services_grid") {
          const gridCols =
            section.columns === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
                <div className="flex flex-col gap-2 max-w-2xl">
                  {section.eyebrow && (
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      {section.eyebrow}
                    </span>
                  )}
                  <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                    {section.heading}
                  </h2>
                  {section.description && (
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {section.description}
                    </p>
                  )}
                </div>

                <div className={`grid ${gridCols} gap-6 items-stretch`}>
                  {(section.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-4 h-full"
                    >
                      <div className="flex flex-col gap-3">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            loading="lazy"
                            className="w-full h-44 object-cover rounded-md border border-light-outline-variant"
                          />
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                              <span
                                className="material-symbols-outlined text-[20px]"
                                aria-hidden="true"
                              >
                                {item.icon || "domain"}
                              </span>
                            </div>
                            {item.badge && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                        <h3 className="font-title text-title-lg text-light-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                          <RichInlineText text={item.description} />
                        </p>
                        {item.bullets?.length > 0 && (
                          <ul className="flex flex-col gap-1.5 pt-1">
                            {item.bullets.filter(Boolean).map((b, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant"
                              >
                                <span
                                  className="material-symbols-outlined text-[16px] text-light-primary mt-0.5 shrink-0"
                                  aria-hidden="true"
                                >
                                  check
                                </span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      {item.ctaLabel && item.ctaHref && (
                        <div className="pt-2">
                          <Link
                            href={item.ctaHref}
                            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover"
                          >
                            <span>{item.ctaLabel}</span>
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              arrow_forward
                            </span>
                          </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.type === "location_block") {
          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
                <div className="flex flex-col gap-2 max-w-2xl">
                  {section.eyebrow && (
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      {section.eyebrow}
                    </span>
                  )}
                  <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                    {section.heading}
                  </h2>
                  {section.description && (
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {section.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-6">
                  {(section.locations || []).map((loc) => (
                    <div
                      key={loc.id}
                      className="rounded-lg bg-light-surface border border-light-outline-variant p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                    >
                      {loc.imageUrl && (
                        <figure className="lg:col-span-5 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={loc.imageUrl}
                            alt={loc.imageAlt || loc.name}
                            loading="lazy"
                            className="w-full h-60 object-cover block"
                          />
                          {loc.imageCaption && (
                            <figcaption className="px-3 py-2 font-body text-body-sm text-light-on-surface-variant border-t border-light-outline-variant">
                              {loc.imageCaption}
                            </figcaption>
                          )}
                        </figure>
                      )}
                      <div
                        className={`${loc.imageUrl ? "lg:col-span-7" : "lg:col-span-12"} flex flex-col items-start gap-3`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {loc.eyebrow && (
                            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                              {loc.eyebrow}
                            </span>
                          )}
                          {loc.badge && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                              {loc.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-headline text-headline-sm text-light-on-surface">
                          {loc.name}
                        </h3>
                        {loc.address && (
                          <p className="flex items-start gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                            <span
                              className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                              aria-hidden="true"
                            >
                              location_on
                            </span>
                            <span>{loc.address}</span>
                          </p>
                        )}
                        {loc.description && (
                          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                            {loc.description}
                          </p>
                        )}
                        {loc.chips?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {loc.chips.filter(Boolean).map((chip, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="pt-2">
                          <ActionButton
                            label={loc.ctaLabel}
                            href={loc.ctaHref}
                            variant="primary"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.type === "testimonials") {
          const list = section.useGlobal ? globalTestimonials : section.items;
          return (
            <TestimonialsCarouselBlock
              key={section.id}
              id={section.anchorId || `testimonials-${section.id}`}
              eyebrow={section.eyebrow}
              heading={section.heading}
              items={list}
              background={section.background}
            />
          );
        }

        if (section.type === "faq") {
          const list = section.useGlobal ? globalFaqs : section.items;
          return (
            <FaqAccordionBlock
              key={section.id}
              id={section.anchorId || `faq-${section.id}`}
              eyebrow={section.eyebrow}
              heading={section.heading}
              items={list}
              background={section.background}
            />
          );
        }

        if (section.type === "cta") {
          if (section.showCalBooking) {
            return (
              <section
                key={section.id}
                id={section.anchorId || "contact"}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
                  <FounderCallBooking />
                </div>
              </section>
            );
          }

          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
                <div className="rounded-lg bg-light-surface border border-light-outline-variant p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex flex-col gap-2 max-w-2xl">
                    {section.eyebrow && (
                      <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface text-balance">
                      {section.heading}
                    </h2>
                    {section.description && (
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {section.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <ActionButton
                      label={section.primaryCtaLabel}
                      href={section.primaryCtaHref}
                      variant="primary"
                    />
                    <ActionButton
                      label={section.secondaryCtaLabel}
                      href={section.secondaryCtaHref}
                      variant="secondary"
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (section.type === "rich_text") {
          return (
            <section
              key={section.id}
              id={section.anchorId || undefined}
              className={`${bgClass} border-b border-light-outline-variant`}
            >
              <div className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-6">
                {(section.eyebrow || section.heading) && (
                  <div className="flex flex-col gap-2">
                    {section.eyebrow && (
                      <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                        {section.eyebrow}
                      </span>
                    )}
                    {section.heading && (
                      <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                        {section.heading}
                      </h2>
                    )}
                  </div>
                )}

                <div className="blog-prose flex flex-col gap-4">
                  {(section.blocks || []).map((block) => {
                    if (block.type === "heading") {
                      return block.level === 2 ? (
                        <h2 key={block.id}>{block.text}</h2>
                      ) : (
                        <h3 key={block.id}>{block.text}</h3>
                      );
                    }
                    if (block.type === "paragraph") {
                      return (
                        <p key={block.id}>
                          <RichInlineText text={block.text} />
                        </p>
                      );
                    }
                    if (block.type === "list") {
                      const ListTag = block.ordered ? "ol" : "ul";
                      return (
                        <ListTag
                          key={block.id}
                          className={
                            block.ordered
                              ? "list-decimal pl-6 space-y-1.5"
                              : "list-disc pl-6 space-y-1.5"
                          }
                        >
                          {block.items.map((li, i) => (
                            <li key={i}>
                              <RichInlineText text={li} />
                            </li>
                          ))}
                        </ListTag>
                      );
                    }
                    if (block.type === "quote") {
                      return (
                        <blockquote key={block.id}>
                          <RichInlineText text={block.text} />
                        </blockquote>
                      );
                    }
                    if (block.type === "image") {
                      return (
                        <figure key={block.id} className="my-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={block.url}
                            alt={block.alt || "Content image"}
                            loading="lazy"
                            className="w-full rounded-lg border border-light-outline-variant"
                          />
                          {block.caption && (
                            <figcaption className="mt-2 font-body text-body-sm text-light-on-surface-variant">
                              {block.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}
    </>
  );
}

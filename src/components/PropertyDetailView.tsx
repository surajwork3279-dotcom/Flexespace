"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { PropertyData } from "@/lib/types";
import { ImageDropzone } from "./ImageDropzone";
import { InlineEditable } from "./InlineEditable";

const AMENITY_ICON_OPTIONS = [
  "wifi",
  "bolt",
  "fingerprint",
  "local_cafe",
  "support_agent",
  "call",
  "print",
  "local_parking",
  "cleaning_services",
  "restaurant",
  "receipt_long",
  "local_laundry_service",
  "meeting_room",
  "desk",
  "domain",
  "security",
  "ac_unit",
  "ev_station",
  "fitness_center",
  "kitchen",
  "bed",
  "verified",
];

interface PropertyDetailViewProps {
  property: PropertyData;
  editable?: boolean;
  onChange?: (next: PropertyData) => void;
}

export function PropertyDetailView({
  property,
  editable = false,
  onChange,
}: PropertyDetailViewProps) {
  const [iconPickerAmenityId, setIconPickerAmenityId] = useState<string | null>(
    null,
  );
  const [replacingImageId, setReplacingImageId] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  function update(patch: Partial<PropertyData>) {
    if (!onChange) return;
    onChange({ ...property, ...patch });
  }

  function handleMoveImage(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= property.images.length) return;
    const next = [...property.images];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    update({ images: next });
  }

  function handleMakeCover(index: number) {
    if (index === 0) return;
    const next = [...property.images];
    const [moved] = next.splice(index, 1);
    next.unshift(moved);
    update({ images: next });
  }

  function handleDeleteImage(id: string) {
    if (property.images.length <= 1) return;
    update({ images: property.images.filter((img) => img.id !== id) });
  }

  async function handleReplaceImageFile(file: File | undefined) {
    if (!file || !replacingImageId) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string };
      if (res.ok && data.url) {
        update({
          images: property.images.map((img) =>
            img.id === replacingImageId
              ? { ...img, url: data.url!, alt: img.alt || file.name }
              : img,
          ),
        });
      }
    } finally {
      setReplacingImageId(null);
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  }

  const mainImage = property.images[0];
  const secondaryImages = property.images.slice(1, 3);
  const extraImages = property.images.slice(3);

  const whatsappPrimaryHref = `https://api.whatsapp.com/send?phone=919899557876&text=${encodeURIComponent(
    property.whatsappText,
  )}`;
  const whatsappTourHref = `https://api.whatsapp.com/send?phone=919899557876&text=${encodeURIComponent(
    property.tourWhatsappText,
  )}`;

  function renderImageControls(imgId: string, index: number) {
    if (!editable) return null;
    return (
      <div className="absolute top-2 right-2 z-10 flex flex-wrap items-center gap-1 bg-on-surface/90 text-on-primary rounded-sm p-1">
        {index > 0 && (
          <button
            type="button"
            title="Make primary cover photo"
            onClick={() => handleMakeCover(index)}
            className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-sm hover:bg-primary text-mono-sm font-mono transition-colors"
          >
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              star
            </span>
            <span>Cover</span>
          </button>
        )}
        <button
          type="button"
          title="Move earlier"
          disabled={index === 0}
          onClick={() => handleMoveImage(index, -1)}
          className="inline-flex items-center justify-center w-7 h-7 rounded-sm hover:bg-primary disabled:opacity-35 transition-colors"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <button
          type="button"
          title="Move later"
          disabled={index === property.images.length - 1}
          onClick={() => handleMoveImage(index, 1)}
          className="inline-flex items-center justify-center w-7 h-7 rounded-sm hover:bg-primary disabled:opacity-35 transition-colors"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
        <button
          type="button"
          title="Replace photo"
          onClick={() => {
            setReplacingImageId(imgId);
            replaceInputRef.current?.click();
          }}
          className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-sm hover:bg-primary text-mono-sm font-mono transition-colors"
        >
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            swap_horiz
          </span>
          <span>Replace</span>
        </button>
        <button
          type="button"
          title={
            property.images.length <= 1
              ? "At least 1 image is required"
              : "Delete photo"
          }
          disabled={property.images.length <= 1}
          onClick={() => handleDeleteImage(imgId)}
          className="inline-flex items-center justify-center w-7 h-7 rounded-sm hover:bg-error disabled:opacity-35 transition-colors"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            delete
          </span>
        </button>
      </div>
    );
  }

  return (
    <main id="top" className="flex-1">
      {editable && (
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleReplaceImageFile(e.target.files?.[0])}
        />
      )}

      {/* 1. Space Detail Header & Gallery */}
      <section className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col gap-gutter-xl">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-gutter-xs"
          >
            {editable ? (
              <span className="font-body text-body-sm text-on-surface-variant">
                Home
              </span>
            ) : (
              <Link
                href="/"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Home
              </Link>
            )}
            <span
              className="font-body text-body-sm text-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            {editable ? (
              <span className="font-body text-body-sm text-on-surface-variant">
                {property.breadcrumbCategory}
              </span>
            ) : (
              <Link
                href={property.breadcrumbCategoryHref}
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                {property.breadcrumbCategory}
              </Link>
            )}
            <span
              className="font-body text-body-sm text-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            <span
              className="font-label text-label-md text-on-surface"
              data-design-text-token="label-md"
            >
              {property.name}
            </span>
          </nav>

          {/* Title & Intro Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm w-full">
                <span
                  data-component-id="badge-numeric"
                  data-component-type="badge"
                  data-component-variant="numeric"
                  role="status"
                  className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-md py-gutter-xs"
                >
                  <InlineEditable
                    editable={editable}
                    autoWidth
                    value={property.primaryBadge}
                    onChange={(primaryBadge) => update({ primaryBadge })}
                    className="font-mono text-mono-sm tabular-nums"
                    dataDesignTextToken="mono-sm"
                    ariaLabel="Primary capacity badge"
                  />
                </span>
                <span className="inline-flex items-center rounded-full bg-surface-container text-on-surface px-gutter-md py-gutter-xs border border-outline">
                  <InlineEditable
                    editable={editable}
                    autoWidth
                    value={property.secondaryBadge}
                    onChange={(secondaryBadge) => update({ secondaryBadge })}
                    className="font-mono text-mono-sm tabular-nums"
                    dataDesignTextToken="mono-sm"
                    ariaLabel="Location or pricing badge"
                  />
                </span>
              </div>

              <div className="w-full">
                <InlineEditable
                  as="h1"
                  editable={editable}
                  value={property.name}
                  onChange={(name) =>
                    update({ name, breadcrumbCurrent: name })
                  }
                  className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                  dataDesignTextToken="display-lg"
                  ariaLabel="Property Name"
                />
              </div>

              {(editable || property.tagline) && (
                <div className="w-full">
                  <InlineEditable
                    as="p"
                    editable={editable}
                    value={property.tagline}
                    onChange={(tagline) => update({ tagline })}
                    placeholder="Add property tagline..."
                    className="font-title text-title-md text-primary"
                    dataDesignTextToken="title-md"
                    ariaLabel="Property Tagline"
                  />
                </div>
              )}

              <div className="font-body text-body-md text-on-surface-variant flex items-start gap-gutter-xs w-full">
                <span
                  className="material-symbols-outlined text-title-md text-primary shrink-0 mt-1"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <div className="flex-1">
                  <InlineEditable
                    as="span"
                    editable={editable}
                    multiline
                    value={property.address}
                    onChange={(address) => update({ address })}
                    className="font-body text-body-md text-on-surface-variant"
                    dataDesignTextToken="body-md"
                    ariaLabel="Full Address"
                  />
                </div>
              </div>

              <div className="w-full max-w-prose">
                <InlineEditable
                  as="p"
                  editable={editable}
                  multiline
                  value={property.overview}
                  onChange={(overview) => update({ overview })}
                  className="font-body text-body-lg text-on-surface-variant text-pretty"
                  dataDesignTextToken="body-lg"
                  ariaLabel="Property Overview Description"
                />
              </div>
            </div>

            {/* Quick Action Card */}
            <div className="lg:col-span-5 bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline pb-gutter-md">
                <InlineEditable
                  editable={editable}
                  value={property.highlightsTitle}
                  onChange={(highlightsTitle) => update({ highlightsTitle })}
                  className="font-title text-title-lg text-on-surface"
                  dataDesignTextToken="title-lg"
                  ariaLabel="Highlights Card Title"
                />
                <div className="shrink-0">
                  <InlineEditable
                    editable={editable}
                    value={property.highlightsBadge}
                    onChange={(highlightsBadge) => update({ highlightsBadge })}
                    className="font-mono text-mono-sm text-primary text-right"
                    dataDesignTextToken="mono-sm"
                    ariaLabel="Highlights Card Eyebrow"
                  />
                </div>
              </div>

              <ul className="flex flex-col gap-gutter-sm">
                {property.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-gutter-md"
                  >
                    <div className="flex-1">
                      <InlineEditable
                        editable={editable}
                        value={item.label}
                        onChange={(label) => {
                          const next = property.highlights.map((h, i) =>
                            i === idx ? { ...h, label } : h,
                          );
                          update({ highlights: next });
                        }}
                        className="font-body text-body-md text-on-surface-variant"
                        dataDesignTextToken="body-md"
                        ariaLabel={`Highlight label ${idx + 1}`}
                      />
                    </div>
                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <InlineEditable
                        editable={editable}
                        value={item.value}
                        onChange={(value) => {
                          const next = property.highlights.map((h, i) =>
                            i === idx ? { ...h, value } : h,
                          );
                          update({ highlights: next });
                        }}
                        className={
                          item.accent
                            ? "font-label text-label-md text-primary text-right tabular-nums"
                            : "font-mono text-mono-sm text-on-surface text-right tabular-nums"
                        }
                        dataDesignTextToken={
                          item.accent ? "label-md" : "mono-sm"
                        }
                        ariaLabel={`Highlight value ${idx + 1}`}
                      />
                      {editable && (
                        <button
                          type="button"
                          title="Remove highlight row"
                          onClick={() =>
                            update({
                              highlights: property.highlights.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          className="text-on-surface-variant hover:text-error p-1 transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-body-md"
                            aria-hidden="true"
                          >
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {editable && (
                <button
                  type="button"
                  onClick={() =>
                    update({
                      highlights: [
                        ...property.highlights,
                        { label: "New Spec", value: "VALUE" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-primary-hover w-fit"
                >
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    add_circle
                  </span>
                  <span>Add Highlight Metadata</span>
                </button>
              )}

              <div className="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm">
                {editable ? (
                  <div className="flex-1 inline-flex items-center justify-center rounded-sm bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-12">
                    <InlineEditable
                      editable
                      value={property.primaryCtaLabel}
                      onChange={(primaryCtaLabel) =>
                        update({ primaryCtaLabel })
                      }
                      className="font-label text-label-lg text-on-primary text-center border-on-primary/40"
                      ariaLabel="Primary CTA label"
                    />
                  </div>
                ) : (
                  <a
                    href="#contact"
                    data-component-id="button-primary"
                    data-component-type="button"
                    data-component-variant="primary"
                    className="flex-1 inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
                  >
                    <span
                      className="font-label text-label-lg"
                      data-design-text-token="label-lg"
                    >
                      {property.primaryCtaLabel}
                    </span>
                  </a>
                )}

                {editable ? (
                  <div className="inline-flex items-center justify-center rounded-sm bg-surface text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-12">
                    <InlineEditable
                      editable
                      value={property.whatsappCtaLabel}
                      onChange={(whatsappCtaLabel) =>
                        update({ whatsappCtaLabel })
                      }
                      className="font-label text-label-lg text-on-surface text-center"
                      ariaLabel="Secondary WhatsApp CTA label"
                    />
                  </div>
                ) : (
                  <a
                    href={whatsappPrimaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-component-id="button-secondary"
                    data-component-type="button"
                    data-component-variant="secondary"
                    className="inline-flex items-center justify-center rounded-sm bg-surface hover:bg-surface-container text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
                  >
                    <span
                      className="font-label text-label-lg"
                      data-design-text-token="label-lg"
                    >
                      {property.whatsappCtaLabel}
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 3-Image Architectural Gallery (+ Additional Photos & Drag-Drop Upload Zone in Edit Mode) */}
          <div className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
              {mainImage && (
                <div className="lg:col-span-8 relative border border-outline rounded-lg overflow-hidden bg-surface-container-low group">
                  {renderImageControls(mainImage.id, 0)}
                  <img
                    src={mainImage.url}
                    alt={mainImage.alt}
                    className="w-full h-72 lg:h-96 object-cover block"
                  />
                  {editable && (
                    <div className="px-gutter-md py-gutter-xs bg-surface border-t border-outline flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary shrink-0">
                        COVER PHOTO ALT:
                      </span>
                      <InlineEditable
                        editable
                        value={mainImage.alt}
                        onChange={(alt) =>
                          update({
                            images: property.images.map((img) =>
                              img.id === mainImage.id ? { ...img, alt } : img,
                            ),
                          })
                        }
                        className="font-body text-body-sm text-on-surface-variant"
                        ariaLabel="Cover image alt text"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-md">
                {secondaryImages.map((img, i) => {
                  const absoluteIdx = i + 1;
                  return (
                    <div
                      key={img.id}
                      className="relative border border-outline rounded-lg overflow-hidden bg-surface-container-low"
                    >
                      {renderImageControls(img.id, absoluteIdx)}
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-44 lg:h-[184px] object-cover block"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {extraImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                {extraImages.map((img, i) => {
                  const absoluteIdx = i + 3;
                  return (
                    <div
                      key={img.id}
                      className="relative border border-outline rounded-lg overflow-hidden bg-surface-container-low"
                    >
                      {renderImageControls(img.id, absoluteIdx)}
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-48 object-cover block"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {editable && (
              <ImageDropzone
                multiple
                label="Drag & drop property photos here to add to gallery, or click to browse"
                sublabel="Uploaded images preview immediately · Use controls on each photo to reorder, replace, make cover, or delete"
                onUploaded={(uploaded) => {
                  const appended = uploaded.map((item, idx) => ({
                    id: `img-${Date.now()}-${idx}`,
                    url: item.url,
                    alt: `${property.name} — ${item.filename}`,
                  }));
                  update({ images: [...property.images, ...appended] });
                }}
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. Capacity & Seating / Stay Formats Breakdown */}
      <section className="bg-surface-container-low border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.capacityEyebrow}
              onChange={(capacityEyebrow) => update({ capacityEyebrow })}
              className="font-mono text-mono-sm text-primary"
              dataDesignTextToken="mono-sm"
              ariaLabel="Capacity section eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.capacityHeading}
              onChange={(capacityHeading) => update({ capacityHeading })}
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
              dataDesignTextToken="headline-lg"
              ariaLabel="Capacity section heading"
            />
            <InlineEditable
              as="p"
              editable={editable}
              multiline
              value={property.capacityDescription}
              onChange={(capacityDescription) =>
                update({ capacityDescription })
              }
              className="font-body text-body-md text-on-surface-variant text-pretty"
              dataDesignTextToken="body-md"
              ariaLabel="Capacity section description"
            />
          </div>

          <div
            data-component-id="table-standard"
            data-component-type="table"
            data-component-variant="standard"
            className="w-full overflow-x-auto border border-outline rounded-lg bg-surface"
          >
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline">
                <tr>
                  <th scope="col" className="px-gutter-lg py-gutter-md">
                    <span
                      className="font-label text-label-md text-on-surface uppercase"
                      data-design-text-token="label-md"
                    >
                      {property.capacityCol1Header}
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md">
                    <span
                      className="font-label text-label-md text-on-surface uppercase"
                      data-design-text-token="label-md"
                    >
                      {property.capacityCol2Header}
                    </span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md">
                    <span
                      className="font-label text-label-md text-on-surface uppercase"
                      data-design-text-token="label-md"
                    >
                      {property.capacityCol3Header}
                    </span>
                  </th>
                  {editable && (
                    <th scope="col" className="px-gutter-md py-gutter-md w-12">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {property.capacityRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-gutter-md">
                      <InlineEditable
                        editable={editable}
                        value={row.format}
                        onChange={(format) =>
                          update({
                            capacityRows: property.capacityRows.map((r) =>
                              r.id === row.id ? { ...r, format } : r,
                            ),
                          })
                        }
                        className="font-title text-title-md text-on-surface"
                        dataDesignTextToken="title-md"
                        ariaLabel="Format name"
                      />
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <InlineEditable
                        editable={editable}
                        value={row.inventory}
                        onChange={(inventory) =>
                          update({
                            capacityRows: property.capacityRows.map((r) =>
                              r.id === row.id ? { ...r, inventory } : r,
                            ),
                          })
                        }
                        className="font-mono text-mono-sm text-primary tabular-nums"
                        dataDesignTextToken="mono-sm"
                        ariaLabel="Inventory or pricing"
                      />
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <InlineEditable
                        editable={editable}
                        multiline
                        value={row.configuration}
                        onChange={(configuration) =>
                          update({
                            capacityRows: property.capacityRows.map((r) =>
                              r.id === row.id ? { ...r, configuration } : r,
                            ),
                          })
                        }
                        className="font-body text-body-md text-on-surface-variant"
                        dataDesignTextToken="body-md"
                        ariaLabel="Configuration description"
                      />
                    </td>
                    {editable && (
                      <td className="px-gutter-md py-gutter-md text-right">
                        <button
                          type="button"
                          title="Delete row"
                          onClick={() =>
                            update({
                              capacityRows: property.capacityRows.filter(
                                (r) => r.id !== row.id,
                              ),
                            })
                          }
                          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-on-surface-variant hover:text-error hover:bg-error-container transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-body-md"
                            aria-hidden="true"
                          >
                            delete
                          </span>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {editable && (
              <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline">
                <button
                  type="button"
                  onClick={() =>
                    update({
                      capacityRows: [
                        ...property.capacityRows,
                        {
                          id: `row-${Date.now()}`,
                          format: "New Plan / Format",
                          inventory: "Pricing / Count",
                          configuration:
                            "Describe seating, room details, or ideal team fit",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-primary-hover"
                >
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    add_circle
                  </span>
                  <span>Add Plan / Capacity Row</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Key Amenities (Full CRUD in Edit Mode) */}
      <section className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.amenitiesEyebrow}
              onChange={(amenitiesEyebrow) => update({ amenitiesEyebrow })}
              className="font-mono text-mono-sm text-primary"
              dataDesignTextToken="mono-sm"
              ariaLabel="Amenities section eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.amenitiesHeading}
              onChange={(amenitiesHeading) => update({ amenitiesHeading })}
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
              dataDesignTextToken="headline-lg"
              ariaLabel="Amenities section heading"
            />
            <InlineEditable
              as="p"
              editable={editable}
              multiline
              value={property.amenitiesDescription}
              onChange={(amenitiesDescription) =>
                update({ amenitiesDescription })
              }
              className="font-body text-body-md text-on-surface-variant text-pretty"
              dataDesignTextToken="body-md"
              ariaLabel="Amenities section description"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {property.amenities.map((amenity) => (
              <div
                key={amenity.id}
                className="relative bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  {editable ? (
                    <div className="relative">
                      <button
                        type="button"
                        title="Change amenity icon"
                        onClick={() =>
                          setIconPickerAmenityId(
                            iconPickerAmenityId === amenity.id
                              ? null
                              : amenity.id,
                          )
                        }
                        className="inline-flex items-center gap-gutter-xs rounded-sm border border-dashed border-primary/50 hover:border-primary bg-surface px-gutter-sm py-gutter-xs text-primary"
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          {amenity.icon}
                        </span>
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          expand_more
                        </span>
                      </button>

                      {iconPickerAmenityId === amenity.id && (
                        <div className="absolute left-0 top-full mt-1 z-30 w-60 bg-surface border border-outline rounded-lg p-gutter-sm grid grid-cols-6 gap-1">
                          {AMENITY_ICON_OPTIONS.map((iconName) => (
                            <button
                              key={iconName}
                              type="button"
                              title={iconName}
                              onClick={() => {
                                update({
                                  amenities: property.amenities.map((a) =>
                                    a.id === amenity.id
                                      ? { ...a, icon: iconName }
                                      : a,
                                  ),
                                });
                                setIconPickerAmenityId(null);
                              }}
                              className={`w-8 h-8 rounded-sm flex items-center justify-center transition-colors ${
                                amenity.icon === iconName
                                  ? "bg-primary text-on-primary"
                                  : "hover:bg-primary-container text-on-surface"
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                {iconName}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span
                      className="material-symbols-outlined text-title-lg text-primary"
                      aria-hidden="true"
                    >
                      {amenity.icon}
                    </span>
                  )}

                  {editable && (
                    <button
                      type="button"
                      title="Remove amenity"
                      onClick={() =>
                        update({
                          amenities: property.amenities.filter(
                            (a) => a.id !== amenity.id,
                          ),
                        })
                      }
                      className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-error hover:bg-error-container transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        delete
                      </span>
                    </button>
                  )}
                </div>

                <InlineEditable
                  as="h3"
                  editable={editable}
                  value={amenity.title}
                  onChange={(title) =>
                    update({
                      amenities: property.amenities.map((a) =>
                        a.id === amenity.id ? { ...a, title } : a,
                      ),
                    })
                  }
                  className="font-title text-title-md text-on-surface"
                  dataDesignTextToken="title-md"
                  ariaLabel="Amenity title"
                />

                <InlineEditable
                  as="p"
                  editable={editable}
                  multiline
                  value={amenity.description}
                  onChange={(description) =>
                    update({
                      amenities: property.amenities.map((a) =>
                        a.id === amenity.id ? { ...a, description } : a,
                      ),
                    })
                  }
                  className="font-body text-body-sm text-on-surface-variant"
                  dataDesignTextToken="body-sm"
                  ariaLabel="Amenity description"
                />
              </div>
            ))}

            {editable && (
              <button
                type="button"
                onClick={() =>
                  update({
                    amenities: [
                      ...property.amenities,
                      {
                        id: `amenity-${Date.now()}`,
                        icon: "verified",
                        title: "New Amenity",
                        description:
                          "Short description of this included facility or service.",
                      },
                    ],
                  })
                }
                className="border-2 border-dashed border-primary/50 hover:border-primary hover:bg-primary-container/30 rounded-lg p-gutter-lg flex flex-col items-center justify-center gap-gutter-xs text-primary min-h-[160px] transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  aria-hidden="true"
                >
                  add_circle
                </span>
                <span className="font-label text-label-lg">Add Amenity</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. Location Highlights & Connectivity */}
      <section className="bg-surface-container-low border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.locationEyebrow}
              onChange={(locationEyebrow) => update({ locationEyebrow })}
              className="font-mono text-mono-sm text-primary"
              dataDesignTextToken="mono-sm"
              ariaLabel="Location highlights eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.locationHeading}
              onChange={(locationHeading) => update({ locationHeading })}
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
              dataDesignTextToken="headline-lg"
              ariaLabel="Location highlights heading"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {property.locationHighlights.map((item) => (
              <div
                key={item.id}
                className="relative bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs h-full"
              >
                <div className="flex items-start justify-between gap-gutter-xs">
                  <InlineEditable
                    editable={editable}
                    value={item.metric}
                    onChange={(metric) =>
                      update({
                        locationHighlights: property.locationHighlights.map(
                          (l) => (l.id === item.id ? { ...l, metric } : l),
                        ),
                      })
                    }
                    className="font-display text-headline-md text-primary tabular-nums"
                    dataDesignTextToken="headline-md"
                    ariaLabel="Connectivity metric"
                  />
                  {editable && (
                    <button
                      type="button"
                      title="Remove highlight"
                      onClick={() =>
                        update({
                          locationHighlights:
                            property.locationHighlights.filter(
                              (l) => l.id !== item.id,
                            ),
                        })
                      }
                      className="text-on-surface-variant hover:text-error p-1"
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        close
                      </span>
                    </button>
                  )}
                </div>
                <InlineEditable
                  as="span"
                  editable={editable}
                  multiline
                  value={item.description}
                  onChange={(description) =>
                    update({
                      locationHighlights: property.locationHighlights.map(
                        (l) => (l.id === item.id ? { ...l, description } : l),
                      ),
                    })
                  }
                  className="font-body text-body-md text-on-surface"
                  dataDesignTextToken="body-md"
                  ariaLabel="Connectivity description"
                />
              </div>
            ))}

            {editable && (
              <button
                type="button"
                onClick={() =>
                  update({
                    locationHighlights: [
                      ...property.locationHighlights,
                      {
                        id: `loc-${Date.now()}`,
                        metric: "10 mins",
                        description: "Nearby landmark or transit connection",
                      },
                    ],
                  })
                }
                className="border-2 border-dashed border-primary/50 hover:border-primary hover:bg-primary-container/30 rounded-lg p-gutter-lg flex flex-col items-center justify-center gap-gutter-xs text-primary min-h-[120px] transition-colors"
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  add_circle
                </span>
                <span className="font-label text-label-md">Add Highlight</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 5. Similar Space & Quick Tour CTA */}
      <section id="contact" className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Similar Space Card */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span
              className="font-mono text-mono-sm text-primary"
              data-design-text-token="mono-sm"
            >
              {property.similarSpace.sectionEyebrow}
            </span>
            <article
              data-component-id="card-action"
              data-component-type="card"
              data-component-variant="action"
              className="bg-surface-container-low border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
                <div className="sm:col-span-5">
                  <img
                    src={property.similarSpace.image}
                    alt={property.similarSpace.imageAlt}
                    className="w-full h-48 sm:h-full object-cover block"
                  />
                </div>
                <div className="sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-sm">
                    <span
                      className="inline-flex items-center self-start rounded-full bg-primary-container text-on-primary-container px-gutter-md py-gutter-xs font-mono text-mono-sm tabular-nums"
                      data-design-text-token="mono-sm"
                    >
                      {property.similarSpace.badge}
                    </span>
                    <h3
                      className="font-title text-title-lg text-on-surface"
                      data-design-text-token="title-lg"
                    >
                      {property.similarSpace.title}
                    </h3>
                    <p
                      className="font-body text-body-sm text-on-surface-variant"
                      data-design-text-token="body-sm"
                    >
                      {property.similarSpace.description}
                    </p>
                  </div>
                  {editable ? (
                    <span className="font-label text-label-md text-primary inline-flex items-center gap-gutter-xs">
                      <span>{property.similarSpace.ctaLabel}</span>
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                  ) : (
                    <Link
                      href={property.similarSpace.ctaHref}
                      className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change"
                    >
                      <span data-design-text-token="label-md">
                        {property.similarSpace.ctaLabel}
                      </span>
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* Book a Tour CTA Card */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <InlineEditable
              editable={editable}
              value={property.tourEyebrow}
              onChange={(tourEyebrow) => update({ tourEyebrow })}
              className="font-mono text-mono-sm text-primary"
              dataDesignTextToken="mono-sm"
              ariaLabel="Tour CTA eyebrow"
            />
            <div className="bg-surface-container-low border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
              <div className="flex flex-col gap-gutter-sm">
                <InlineEditable
                  as="h2"
                  editable={editable}
                  value={property.tourHeading}
                  onChange={(tourHeading) => update({ tourHeading })}
                  className="font-headline text-headline-sm text-on-surface text-balance"
                  dataDesignTextToken="headline-sm"
                  ariaLabel="Tour CTA heading"
                />
                <InlineEditable
                  as="p"
                  editable={editable}
                  multiline
                  value={property.tourDescription}
                  onChange={(tourDescription) => update({ tourDescription })}
                  className="font-body text-body-md text-on-surface-variant text-pretty"
                  dataDesignTextToken="body-md"
                  ariaLabel="Tour CTA description"
                />
              </div>
              <div className="flex flex-wrap items-center gap-gutter-md">
                {editable ? (
                  <div className="inline-flex items-center justify-center rounded-sm bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-12">
                    <InlineEditable
                      editable
                      value={property.tourCtaLabel}
                      onChange={(tourCtaLabel) => update({ tourCtaLabel })}
                      className="font-label text-label-lg text-on-primary border-on-primary/40"
                      ariaLabel="Tour CTA button label"
                    />
                  </div>
                ) : (
                  <a
                    href={whatsappTourHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-component-id="button-primary"
                    data-component-type="button"
                    data-component-variant="primary"
                    className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
                  >
                    <span
                      className="font-label text-label-lg"
                      data-design-text-token="label-lg"
                    >
                      {property.tourCtaLabel}
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

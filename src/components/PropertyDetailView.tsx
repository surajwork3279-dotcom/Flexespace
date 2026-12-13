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
      <div className="absolute top-2 right-2 z-10 flex flex-wrap items-center gap-1 bg-light-on-surface/90 text-light-on-primary rounded p-1">
        {index > 0 && (
          <button
            type="button"
            title="Make primary cover photo"
            onClick={() => handleMakeCover(index)}
            className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded hover:bg-light-primary text-label-sm font-mono transition-colors"
          >
            <span
              className="material-symbols-outlined text-[14px]"
              aria-hidden="true"
            >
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
          className="inline-flex items-center justify-center w-7 h-7 rounded hover:bg-light-primary disabled:opacity-35 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
        </button>
        <button
          type="button"
          title="Move later"
          disabled={index === property.images.length - 1}
          onClick={() => handleMoveImage(index, 1)}
          className="inline-flex items-center justify-center w-7 h-7 rounded hover:bg-light-primary disabled:opacity-35 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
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
          className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded hover:bg-light-primary text-label-sm font-mono transition-colors"
        >
          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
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
          className="inline-flex items-center justify-center w-7 h-7 rounded hover:bg-light-error disabled:opacity-35 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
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
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5"
          >
            {editable ? (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Home
              </span>
            ) : (
              <Link
                href="/"
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
              >
                Home
              </Link>
            )}
            <span
              className="font-body text-body-sm text-light-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            {editable ? (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {property.breadcrumbCategory}
              </span>
            ) : (
              <Link
                href={property.breadcrumbCategoryHref}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
              >
                {property.breadcrumbCategory}
              </Link>
            )}
            <span
              className="font-body text-body-sm text-light-on-surface-variant"
              aria-hidden="true"
            >
              /
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              {property.name}
            </span>
          </nav>

          {/* Title & Intro Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col items-start gap-4">
              <div className="flex flex-wrap items-center gap-2 w-full">
                <span
                  role="status"
                  className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                >
                  <InlineEditable
                    editable={editable}
                    autoWidth
                    value={property.primaryBadge}
                    onChange={(primaryBadge) => update({ primaryBadge })}
                    className="font-label text-label-md tabular-nums"
                    ariaLabel="Primary capacity badge"
                  />
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant">
                  <InlineEditable
                    editable={editable}
                    autoWidth
                    value={property.secondaryBadge}
                    onChange={(secondaryBadge) => update({ secondaryBadge })}
                    className="font-label text-label-md tabular-nums"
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
                  className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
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
                    className="font-title text-title-md text-light-primary"
                    ariaLabel="Property Tagline"
                  />
                </div>
              )}

              <div className="font-body text-body-md text-light-on-surface-variant flex items-start gap-1.5 w-full">
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-1"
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
                    className="font-body text-body-md text-light-on-surface-variant"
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
                  className="font-body text-body-lg text-light-on-surface-variant text-pretty"
                  ariaLabel="Property Overview Description"
                />
              </div>
            </div>

            {/* Quick Action Card */}
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
                <InlineEditable
                  editable={editable}
                  value={property.highlightsTitle}
                  onChange={(highlightsTitle) => update({ highlightsTitle })}
                  className="font-title text-title-lg text-light-on-surface"
                  ariaLabel="Highlights Card Title"
                />
                <div className="shrink-0">
                  <InlineEditable
                    editable={editable}
                    value={property.highlightsBadge}
                    onChange={(highlightsBadge) => update({ highlightsBadge })}
                    className="font-label text-label-md tracking-wider uppercase text-light-primary text-right"
                    ariaLabel="Highlights Card Eyebrow"
                  />
                </div>
              </div>

              <ul className="flex flex-col gap-2.5">
                {property.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-4"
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
                        className="font-body text-body-md text-light-on-surface-variant"
                        ariaLabel={`Highlight label ${idx + 1}`}
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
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
                            ? "font-label text-label-md text-light-primary text-right tabular-nums"
                            : "font-mono text-label-sm text-light-on-surface text-right tabular-nums"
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
                          className="text-light-on-surface-variant hover:text-light-error p-1 transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-[16px]"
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
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    add_circle
                  </span>
                  <span>Add Highlight Metadata</span>
                </button>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                {editable ? (
                  <div className="flex-1 inline-flex items-center justify-center rounded bg-light-primary text-light-on-primary px-6 py-3 min-h-11">
                    <InlineEditable
                      editable
                      value={property.primaryCtaLabel}
                      onChange={(primaryCtaLabel) =>
                        update({ primaryCtaLabel })
                      }
                      className="font-label text-label-lg text-light-on-primary text-center border-light-on-primary/40"
                      ariaLabel="Primary CTA label"
                    />
                  </div>
                ) : (
                  <a
                    href="#contact"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <span>{property.primaryCtaLabel}</span>
                  </a>
                )}

                {editable ? (
                  <div className="inline-flex items-center justify-center rounded bg-light-surface text-light-primary border border-light-primary px-6 py-3 min-h-11">
                    <InlineEditable
                      editable
                      value={property.whatsappCtaLabel}
                      onChange={(whatsappCtaLabel) =>
                        update({ whatsappCtaLabel })
                      }
                      className="font-label text-label-lg text-light-primary text-center"
                      ariaLabel="Secondary WhatsApp CTA label"
                    />
                  </div>
                ) : (
                  <a
                    href={whatsappPrimaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <span>{property.whatsappCtaLabel}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 3-Image Architectural Gallery (+ Additional Photos & Drag-Drop Upload Zone in Edit Mode) */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {mainImage && (
                <div className="lg:col-span-8 relative border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low group">
                  {renderImageControls(mainImage.id, 0)}
                  <img
                    src={mainImage.url}
                    alt={mainImage.alt}
                    width={1344}
                    height={756}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-72 lg:h-96 object-cover block"
                  />
                  {editable && (
                    <div className="px-4 py-2 bg-light-surface border-t border-light-outline-variant flex items-center gap-2">
                      <span className="font-label text-label-md tracking-wider uppercase text-light-primary shrink-0">
                        Cover Alt:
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
                        className="font-body text-body-sm text-light-on-surface-variant"
                        ariaLabel="Cover image alt text"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {secondaryImages.map((img, i) => {
                  const absoluteIdx = i + 1;
                  return (
                    <div
                      key={img.id}
                      className="relative border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low"
                    >
                      {renderImageControls(img.id, absoluteIdx)}
                      <img
                        src={img.url}
                        alt={img.alt}
                        width={1344}
                        height={756}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-44 lg:h-[184px] object-cover block"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {extraImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {extraImages.map((img, i) => {
                  const absoluteIdx = i + 3;
                  return (
                    <div
                      key={img.id}
                      className="relative border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low"
                    >
                      {renderImageControls(img.id, absoluteIdx)}
                      <img
                        src={img.url}
                        alt={img.alt}
                        width={1344}
                        height={756}
                        loading="lazy"
                        decoding="async"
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
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.capacityEyebrow}
              onChange={(capacityEyebrow) => update({ capacityEyebrow })}
              className="font-label text-label-md tracking-wider uppercase text-light-primary"
              ariaLabel="Capacity section eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.capacityHeading}
              onChange={(capacityHeading) => update({ capacityHeading })}
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance"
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
              className="font-body text-body-md text-light-on-surface-variant text-pretty"
              ariaLabel="Capacity section description"
            />
          </div>

          <div className="w-full overflow-x-auto border border-light-outline-variant rounded-lg bg-light-surface">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-6 py-4">
                    <span className="font-label text-label-md text-light-on-surface uppercase">
                      {property.capacityCol1Header}
                    </span>
                  </th>
                  <th scope="col" className="px-6 py-4">
                    <span className="font-label text-label-md text-light-on-surface uppercase">
                      {property.capacityCol2Header}
                    </span>
                  </th>
                  <th scope="col" className="px-6 py-4">
                    <span className="font-label text-label-md text-light-on-surface uppercase">
                      {property.capacityCol3Header}
                    </span>
                  </th>
                  {editable && (
                    <th scope="col" className="px-4 py-4 w-12">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {property.capacityRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-6 py-4">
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
                        className="font-title text-title-md text-light-on-surface"
                        ariaLabel="Format name"
                      />
                    </td>
                    <td className="px-6 py-4">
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
                        className="font-mono text-label-sm text-light-primary tabular-nums"
                        ariaLabel="Inventory or pricing"
                      />
                    </td>
                    <td className="px-6 py-4">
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
                        className="font-body text-body-md text-light-on-surface-variant"
                        ariaLabel="Configuration description"
                      />
                    </td>
                    {editable && (
                      <td className="px-4 py-4 text-right">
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
                          className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-[16px]"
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
              <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant">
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
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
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
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.amenitiesEyebrow}
              onChange={(amenitiesEyebrow) => update({ amenitiesEyebrow })}
              className="font-label text-label-md tracking-wider uppercase text-light-primary"
              ariaLabel="Amenities section eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.amenitiesHeading}
              onChange={(amenitiesHeading) => update({ amenitiesHeading })}
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance"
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
              className="font-body text-body-md text-light-on-surface-variant text-pretty"
              ariaLabel="Amenities section description"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {property.amenities.map((amenity) => (
              <div
                key={amenity.id}
                className="relative bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3 h-full"
              >
                <div className="flex items-center justify-between gap-2">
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
                        className="inline-flex items-center gap-1 rounded border border-dashed border-light-primary/50 hover:border-light-primary bg-light-surface px-2 py-1 text-light-primary"
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          aria-hidden="true"
                        >
                          {amenity.icon}
                        </span>
                        <span
                          className="material-symbols-outlined text-[14px]"
                          aria-hidden="true"
                        >
                          expand_more
                        </span>
                      </button>

                      {iconPickerAmenityId === amenity.id && (
                        <div className="absolute left-0 top-full mt-1 z-30 w-60 bg-light-surface border border-light-outline-variant rounded-lg p-2 grid grid-cols-6 gap-1 shadow-ambient">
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
                              className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
                                amenity.icon === iconName
                                  ? "bg-light-primary text-light-on-primary"
                                  : "hover:bg-light-primary-container text-light-on-surface"
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-[18px]"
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
                    <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        aria-hidden="true"
                      >
                        {amenity.icon}
                      </span>
                    </div>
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
                      className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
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
                  className="font-title text-title-md text-light-on-surface"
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
                  className="font-body text-body-sm text-light-on-surface-variant"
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
                className="border-2 border-dashed border-light-primary/50 hover:border-light-primary hover:bg-light-primary-container/30 rounded-lg p-6 flex flex-col items-center justify-center gap-1.5 text-light-primary min-h-[160px] transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[24px]"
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
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <InlineEditable
              editable={editable}
              value={property.locationEyebrow}
              onChange={(locationEyebrow) => update({ locationEyebrow })}
              className="font-label text-label-md tracking-wider uppercase text-light-primary"
              ariaLabel="Location highlights eyebrow"
            />
            <InlineEditable
              as="h2"
              editable={editable}
              value={property.locationHeading}
              onChange={(locationHeading) => update({ locationHeading })}
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance"
              ariaLabel="Location highlights heading"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {property.locationHighlights.map((item) => (
              <div
                key={item.id}
                className="relative bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-1.5 h-full"
              >
                <div className="flex items-start justify-between gap-2">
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
                    className="font-headline text-headline-md text-light-primary tabular-nums"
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
                      className="text-light-on-surface-variant hover:text-light-error p-1"
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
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
                  className="font-body text-body-md text-light-on-surface"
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
                className="border-2 border-dashed border-light-primary/50 hover:border-light-primary hover:bg-light-primary-container/30 rounded-lg p-6 flex flex-col items-center justify-center gap-1.5 text-light-primary min-h-[120px] transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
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
      <section
        id="contact"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Similar Space Card */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
              {property.similarSpace.sectionEyebrow}
            </span>
            <article className="bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change">
              <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
                <div className="sm:col-span-5">
                  <img
                    src={property.similarSpace.image}
                    alt={property.similarSpace.imageAlt}
                    width={1152}
                    height={864}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-48 sm:h-full object-cover block"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2.5">
                    <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums">
                      {property.similarSpace.badge}
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {property.similarSpace.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {property.similarSpace.description}
                    </p>
                  </div>
                  {editable ? (
                    <span className="font-label text-label-md text-light-primary inline-flex items-center gap-1">
                      <span>{property.similarSpace.ctaLabel}</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                  ) : (
                    <Link
                      href={property.similarSpace.ctaHref}
                      className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 transition-colors duration-state-change"
                    >
                      <span>{property.similarSpace.ctaLabel}</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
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
          <div className="lg:col-span-6 flex flex-col gap-4">
            <InlineEditable
              editable={editable}
              value={property.tourEyebrow}
              onChange={(tourEyebrow) => update({ tourEyebrow })}
              className="font-label text-label-md tracking-wider uppercase text-light-primary"
              ariaLabel="Tour CTA eyebrow"
            />
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6 h-full">
              <div className="flex flex-col gap-2">
                <InlineEditable
                  as="h2"
                  editable={editable}
                  value={property.tourHeading}
                  onChange={(tourHeading) => update({ tourHeading })}
                  className="font-headline text-headline-sm text-light-on-surface text-balance"
                  ariaLabel="Tour CTA heading"
                />
                <InlineEditable
                  as="p"
                  editable={editable}
                  multiline
                  value={property.tourDescription}
                  onChange={(tourDescription) => update({ tourDescription })}
                  className="font-body text-body-md text-light-on-surface-variant text-pretty"
                  ariaLabel="Tour CTA description"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {editable ? (
                  <div className="inline-flex items-center justify-center rounded bg-light-primary text-light-on-primary px-6 py-3 min-h-11">
                    <InlineEditable
                      editable
                      value={property.tourCtaLabel}
                      onChange={(tourCtaLabel) => update({ tourCtaLabel })}
                      className="font-label text-label-lg text-light-on-primary border-light-on-primary/40"
                      ariaLabel="Tour CTA button label"
                    />
                  </div>
                ) : (
                  <a
                    href={whatsappTourHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <span>{property.tourCtaLabel}</span>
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

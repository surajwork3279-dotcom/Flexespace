"use client";

import { useState } from "react";
import { PageBuilderRenderer } from "@/components/sections/PageBuilderRenderer";
import type {
  BlogBlock,
  FaqItem,
  PageSection,
  PageSectionType,
  TestimonialItem,
} from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

const SECTION_TEMPLATES: Array<{
  type: PageSectionType;
  label: string;
  icon: string;
  description: string;
}> = [
  {
    type: "banner",
    label: "Banner (Hero)",
    icon: "web_asset",
    description: "Hero heading, eyebrow pill, subheading, CTAs, and feature visual.",
  },
  {
    type: "text_image",
    label: "Text and Image",
    icon: "view_sidebar",
    description: "Two-column editorial text, bullets, CTA, and photo with caption.",
  },
  {
    type: "services_grid",
    label: "Services Grid",
    icon: "grid_view",
    description: "2- or 3-column grid of workspace/service cards with icons & badges.",
  },
  {
    type: "location_block",
    label: "Location Block",
    icon: "location_on",
    description: "Gurugram hub card with address, connectivity chips, photo, and CTA.",
  },
  {
    type: "testimonials",
    label: "Testimonials",
    icon: "format_quote",
    description: "Horizontal arrow-controlled testimonial carousel (Global or Custom).",
  },
  {
    type: "faq",
    label: "FAQ Accordion",
    icon: "quiz",
    description: "Expandable Q&A accordion with optional automatic FAQPage JSON-LD.",
  },
  {
    type: "cta",
    label: "Call to Action (CTA)",
    icon: "campaign",
    description: "Conversion banner or embedded 15-minute Cal.com booking widget.",
  },
  {
    type: "rich_text",
    label: "Rich Text / Editorial",
    icon: "article",
    description: "Structured H2/H3 headings, paragraphs, lists, quotes, and images.",
  },
];

export function createSectionFromTemplate(type: PageSectionType): PageSection {
  const id = `sec-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  switch (type) {
    case "banner":
      return {
        id,
        type: "banner",
        visible: true,
        background: "white",
        eyebrow: "Flexespaces · Gurugram",
        headingLevel: 1,
        heading: "Enterprise Workspaces Built for Immediate Scale.",
        subheading:
          "Plug-and-play coworking, acoustic private cabins, and custom managed office floors across Gurugram.",
        primaryCtaLabel: "Book a Free Tour",
        primaryCtaHref: "/#contact",
        secondaryCtaLabel: "Explore Coworking",
        secondaryCtaHref: "/coworking",
        imageUrl: "/images/hero-coworking.jpg",
        imageAlt: "Flexespaces modern coworking floor in Gurugram",
        imageCaption: "",
        align: "left",
      };
    case "text_image":
      return {
        id,
        type: "text_image",
        visible: true,
        background: "slate",
        eyebrow: "Why Choose Flexespaces",
        headingLevel: 2,
        heading: "Zero-CapEx Infrastructure Operational From Day 1",
        body: "Skip multi-year lock-ins and fit-out delays. Every suite includes dual-ISP fiber, 100% power backup, biometric security, and one consolidated GST invoice.",
        bullets: [
          "Move in within 24–72 hours",
          "Dual-ISP enterprise fiber & VLAN options",
          "Single monthly GST-compliant corporate billing",
        ],
        ctaLabel: "Schedule a Walkthrough",
        ctaHref: "/#contact",
        imageUrl: "/images/udyog-vihar-managed-floor.jpg",
        imageAlt: "Custom managed office floor with glass cabins in Gurugram",
        imageCaption: "Turnkey managed office floorplate",
        mediaPosition: "right",
      };
    case "services_grid":
      return {
        id,
        type: "services_grid",
        visible: true,
        background: "white",
        eyebrow: "Our Offerings",
        heading: "Flexible Formats for Every Growth Stage",
        description:
          "Select from desks, acoustic cabins, or full-floor managed headquarters.",
        columns: 3,
        items: [
          {
            id: `srv-${Date.now()}-1`,
            icon: "desk",
            badge: "2–20 Seats",
            title: "Flexible Desks",
            description: "Ergonomic workstations in collaborative zones.",
            bullets: ["High-speed fiber", "Meeting room credits"],
            ctaLabel: "Explore Coworking",
            ctaHref: "/coworking",
          },
          {
            id: `srv-${Date.now()}-2`,
            icon: "meeting_room",
            badge: "4–250+ Seats",
            title: "Private Cabins",
            description: "Lockable acoustic suites with biometric access.",
            bullets: ["24/7 access", "Dedicated IT support"],
            ctaLabel: "View Sector 32",
            ctaHref: "/coworking/sector-32",
          },
          {
            id: `srv-${Date.now()}-3`,
            icon: "domain",
            badge: "2,000–4,000 sq. ft.",
            title: "Managed Offices",
            description: "Custom-branded floors built to enterprise SLAs.",
            bullets: ["Isolated VLAN", "Private reception"],
            ctaLabel: "View Udyog Vihar",
            ctaHref: "/coworking/udyog-vihar",
          },
        ],
      };
    case "location_block":
      return {
        id,
        type: "location_block",
        visible: true,
        background: "slate",
        eyebrow: "Gurugram Locations",
        heading: "Prime Business & Residential Hubs",
        description:
          "Strategically positioned near NH-48, Cyber City, and Yellow Line Metro stations.",
        locations: [
          {
            id: `loc-${Date.now()}-1`,
            eyebrow: "Institutional Area · Sector 32",
            badge: "From ₹5,500 / Seat",
            name: "Flexespaces — Sector 32",
            tagline: "Enterprise-ready coworking near HUDA City Centre Metro",
            address:
              "Institutional Area, Sector 32, Near Rajiv Chowk & NH-48, Gurugram, Haryana 122001",
            description:
              "250+ seats, 15+ private cabins, and turnkey managed office floors minutes from Yellow Line Metro.",
            chips: [
              "250+ Seats",
              "15+ Private Cabins",
              "5 Mins to HUDA Metro",
              "2,000–4,000 sq. ft. Managed",
            ],
            imageUrl: "/images/sector44-main.jpg",
            imageAlt: "Flexespaces Sector 32 Gurugram coworking hub",
            imageCaption: "",
            ctaLabel: "View Sector 32 Property",
            ctaHref: "/coworking/sector-32",
          },
        ],
      };
    case "testimonials":
      return {
        id,
        type: "testimonials",
        visible: true,
        background: "slate",
        eyebrow: "Client Stories",
        heading: "Trusted Across Gurugram Workspaces & Stays",
        useGlobal: true,
        items: [],
      };
    case "faq":
      return {
        id,
        type: "faq",
        visible: true,
        background: "slate",
        eyebrow: "CLARITY & GOVERNANCE",
        heading: "Frequently Asked Questions",
        useGlobal: false,
        emitFaqSchema: true,
        items: [
          {
            id: `faq-${Date.now()}-1`,
            question: "Q1: How quickly can our team move in?",
            answer:
              "Plug-and-play desks and cabins can be activated within 24–72 hours after sign-off.",
          },
        ],
      };
    case "cta":
      return {
        id,
        type: "cta",
        visible: true,
        background: "white",
        eyebrow: "Book a Tour",
        heading: "Ready to Walk Our Gurugram Workspaces?",
        description:
          "Schedule a guided walkthrough or 15-minute video consultation with our advisory desk.",
        primaryCtaLabel: "Book a 15-Minute Video Call",
        primaryCtaHref: "/#contact",
        secondaryCtaLabel: "View Coworking",
        secondaryCtaHref: "/coworking",
        showCalBooking: false,
      };
    case "rich_text":
      return {
        id,
        type: "rich_text",
        visible: true,
        background: "white",
        eyebrow: "Overview",
        heading: "Editorial Content Section",
        blocks: [
          {
            id: `blk-${Date.now()}-1`,
            type: "paragraph",
            text: "Use this structured editorial editor to write **bold** or *italic* copy, H2/H3 subheadings, bullet lists, quotes, and images without touching HTML code.",
          },
        ],
      };
  }
}

interface PageBuilderEditorProps {
  sections: PageSection[];
  onChange: (next: PageSection[]) => void;
  globalTestimonials: TestimonialItem[];
  globalFaqs: FaqItem[];
  readOnly?: boolean;
}

export function PageBuilderEditor({
  sections,
  onChange,
  globalTestimonials,
  globalFaqs,
  readOnly = false,
}: PageBuilderEditorProps) {
  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id || "");
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [mediaTarget, setMediaTarget] = useState<
    ((asset: { url: string; altText: string; caption: string }) => void) | null
  >(null);

  const activeSection =
    sections.find((s) => s.id === selectedId) || sections[0] || null;

  function addSection(type: PageSectionType) {
    if (readOnly) return;
    const created = createSectionFromTemplate(type);
    onChange([...sections, created]);
    setSelectedId(created.id);
    setShowAddPicker(false);
  }

  function updateSection(id: string, nextSec: PageSection) {
    if (readOnly) return;
    onChange(sections.map((s) => (s.id === id ? nextSec : s)));
  }

  function moveSection(index: number, dir: -1 | 1) {
    if (readOnly) return;
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  function duplicateSection(index: number) {
    if (readOnly) return;
    const cloned = JSON.parse(JSON.stringify(sections[index])) as PageSection;
    cloned.id = `sec-${cloned.type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const next = [...sections];
    next.splice(index + 1, 0, cloned);
    onChange(next);
    setSelectedId(cloned.id);
  }

  function removeSection(id: string) {
    if (readOnly) return;
    const next = sections.filter((s) => s.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id || "");
  }

  function handleDrop(targetIndex: number) {
    if (readOnly || dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const next = [...sections];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface border border-light-outline-variant p-4">
        <div>
          <h4 className="font-title text-title-md text-light-on-surface">
            Visual Section Page Builder ({sections.length} section
            {sections.length === 1 ? "" : "s"})
          </h4>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Drag and drop or use arrows to reorder sections. Zero coding required.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLivePreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary px-3.5 py-2 font-label text-label-md text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">
              {showLivePreview ? "edit" : "visibility"}
            </span>
            <span>{showLivePreview ? "Back to Editor" : "Live Visual Preview"}</span>
          </button>
          {!readOnly && (
            <button
              type="button"
              onClick={() => setShowAddPicker((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Add Section</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Section Template Picker */}
      {showAddPicker && !readOnly && (
        <div className="rounded-lg bg-light-surface-container-low border border-light-primary p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-light-on-surface">
              Choose a Reusable Section Template
            </span>
            <button
              type="button"
              onClick={() => setShowAddPicker(false)}
              className="text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SECTION_TEMPLATES.map((tpl) => (
              <button
                key={tpl.type}
                type="button"
                onClick={() => addSection(tpl.type)}
                className="text-left rounded-lg bg-light-surface border border-light-outline-variant hover:border-light-primary p-4 flex flex-col gap-2 transition-colors"
              >
                <div className="w-9 h-9 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    {tpl.icon}
                  </span>
                </div>
                <span className="font-title text-title-md text-light-on-surface">
                  {tpl.label}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {tpl.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Preview Mode */}
      {showLivePreview ? (
        <div className="rounded-lg border border-light-outline-variant overflow-hidden bg-light-surface">
          <div className="px-4 py-2.5 bg-light-primary-container text-light-on-primary-container font-label text-label-sm flex items-center justify-between">
            <span>LIVE PUBLIC LAYOUT PREVIEW</span>
            <span>Exact Flexespaces Design System Components</span>
          </div>
          {sections.length === 0 ? (
            <div className="p-10 text-center font-body text-body-md text-light-on-surface-variant">
              No sections added yet. Click &ldquo;Add Section&rdquo; to compose your page.
            </div>
          ) : (
            <PageBuilderRenderer
              sections={sections}
              globalTestimonials={globalTestimonials}
              globalFaqs={globalFaqs}
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Ordered Section List */}
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            {sections.length === 0 ? (
              <div className="rounded-lg border border-dashed border-light-outline-variant p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                No Page Builder sections yet. Click <strong>Add Section</strong> to insert a Banner, Text &amp; Image, Services Grid, Location Block, Testimonials, FAQ, CTA, or Rich Text block.
              </div>
            ) : (
              sections.map((sec, idx) => {
                const tpl = SECTION_TEMPLATES.find((t) => t.type === sec.type);
                const selected = activeSection?.id === sec.id;
                return (
                  <div
                    key={sec.id}
                    draggable={!readOnly}
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    onClick={() => setSelectedId(sec.id)}
                    className={`cursor-pointer rounded-lg border p-3.5 flex flex-col gap-2 transition-colors ${
                      selected
                        ? "bg-light-primary-container/40 border-light-primary"
                        : "bg-light-surface border-light-outline-variant hover:border-light-primary"
                    } ${sec.visible === false ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0">
                          {tpl?.icon || "view_agenda"}
                        </span>
                        <div className="min-w-0">
                          <div className="font-label text-label-md text-light-on-surface truncate">
                            {idx + 1}. {tpl?.label || sec.type}
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {sec.heading || sec.type}
                          </div>
                        </div>
                      </div>
                      {!readOnly && (
                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            title="Move up"
                            className="p-1 rounded hover:bg-light-surface-container-low disabled:opacity-30"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_upward
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={idx === sections.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            title="Move down"
                            className="p-1 rounded hover:bg-light-surface-container-low disabled:opacity-30"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_downward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateSection(idx)}
                            title="Duplicate section"
                            className="p-1 rounded hover:bg-light-surface-container-low"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              content_copy
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(sec.id, {
                                ...sec,
                                visible: sec.visible === false,
                              })
                            }
                            title={sec.visible === false ? "Show section" : "Hide section"}
                            className="p-1 rounded hover:bg-light-surface-container-low"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {sec.visible === false
                                ? "visibility_off"
                                : "visibility"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(sec.id)}
                            title="Remove section"
                            className="p-1 rounded hover:bg-light-error-container text-light-on-surface-variant hover:text-light-error"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              delete
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Active Section Field Editor */}
          <div className="lg:col-span-8">
            {activeSection ? (
              <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
                  <span className="font-title text-title-md text-light-on-surface">
                    Edit{" "}
                    {SECTION_TEMPLATES.find((t) => t.type === activeSection.type)
                      ?.label || activeSection.type}
                  </span>
                  <div className="flex items-center gap-3">
                    <select
                      disabled={readOnly}
                      value={activeSection.background}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          background: e.target.value as "white" | "slate",
                        })
                      }
                      className="rounded border border-light-outline-variant px-2.5 py-1.5 font-body text-body-sm"
                    >
                      <option value="white">Surface: White (#FFFFFF)</option>
                      <option value="slate">Surface: Soft Slate (#F8FAFC)</option>
                    </select>
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.anchorId || ""}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          anchorId: e.target.value,
                        })
                      }
                      placeholder="Anchor ID (optional)"
                      className="w-36 rounded border border-light-outline-variant px-2.5 py-1.5 font-mono text-body-sm"
                    />
                  </div>
                </div>

                {/* Section-Specific Forms */}
                {activeSection.type === "banner" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-label text-label-sm mb-1">Eyebrow Badge</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-label text-label-sm mb-1">Heading Level</label>
                        <select
                          disabled={readOnly}
                          value={activeSection.headingLevel}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              headingLevel: Number(e.target.value) === 2 ? 2 : 1,
                            })
                          }
                          className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                        >
                          <option value={1}>H1 (Main Title)</option>
                          <option value={2}>H2 (Section Banner)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-label text-label-sm mb-1">Alignment</label>
                        <select
                          disabled={readOnly}
                          value={activeSection.align}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              align: e.target.value === "center" ? "center" : "left",
                            })
                          }
                          className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                        >
                          <option value="left">Left Split</option>
                          <option value="center">Centered</option>
                        </select>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">Heading</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-md"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">Subheading / Intro</label>
                      <textarea
                        rows={3}
                        disabled={readOnly}
                        value={activeSection.subheading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            subheading: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Primary CTA Label</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.primaryCtaLabel}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            primaryCtaLabel: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Primary CTA URL</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.primaryCtaHref}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            primaryCtaHref: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Secondary CTA Label</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.secondaryCtaLabel}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            secondaryCtaLabel: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Secondary CTA URL</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.secondaryCtaHref}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            secondaryCtaHref: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">Banner Image</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={activeSection.imageUrl}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              imageUrl: e.target.value,
                            })
                          }
                          className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                        />
                        {!readOnly && (
                          <button
                            type="button"
                            onClick={() =>
                              setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) =>
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  imageUrl: asset.url,
                                  imageAlt: asset.altText || activeSection.imageAlt,
                                  imageCaption: asset.caption || activeSection.imageCaption,
                                }),
                              )
                            }
                            className="rounded border border-light-primary text-light-primary px-3 py-2 font-label text-label-sm shrink-0"
                          >
                            Choose / Upload
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Image ALT Text</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.imageAlt}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            imageAlt: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Image Caption</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.imageCaption}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            imageCaption: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                  </div>
                )}

                {activeSection.type === "text_image" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-label text-label-sm mb-1">Eyebrow</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-label text-label-sm mb-1">Heading Level</label>
                        <select
                          disabled={readOnly}
                          value={activeSection.headingLevel}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              headingLevel: Number(e.target.value) === 3 ? 3 : 2,
                            })
                          }
                          className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                        >
                          <option value={2}>H2</option>
                          <option value={3}>H3</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-label text-label-sm mb-1">Image Side</label>
                        <select
                          disabled={readOnly}
                          value={activeSection.mediaPosition}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              mediaPosition: e.target.value === "left" ? "left" : "right",
                            })
                          }
                          className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                        >
                          <option value="right">Right</option>
                          <option value="left">Left</option>
                        </select>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">Heading</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-md"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">
                        Body Copy (supports **bold** and *italic*, blank line for new paragraph)
                      </label>
                      <textarea
                        rows={4}
                        disabled={readOnly}
                        value={activeSection.body}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            body: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">
                        Bullet Points (one per line)
                      </label>
                      <textarea
                        rows={3}
                        disabled={readOnly}
                        value={(activeSection.bullets || []).join("\n")}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            bullets: e.target.value.split("\n"),
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">CTA Label</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.ctaLabel}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            ctaLabel: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">CTA URL</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.ctaHref}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            ctaHref: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-label text-label-sm mb-1">Image</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={activeSection.imageUrl}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              imageUrl: e.target.value,
                            })
                          }
                          className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                        />
                        {!readOnly && (
                          <button
                            type="button"
                            onClick={() =>
                              setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) =>
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  imageUrl: asset.url,
                                  imageAlt: asset.altText || activeSection.imageAlt,
                                  imageCaption: asset.caption || activeSection.imageCaption,
                                }),
                              )
                            }
                            className="rounded border border-light-primary text-light-primary px-3 py-2 font-label text-label-sm"
                          >
                            Choose / Upload
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Image ALT Text</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.imageAlt}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            imageAlt: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm mb-1">Image Caption</label>
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.imageCaption}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            imageCaption: e.target.value,
                          })
                        }
                        className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                  </div>
                )}

                {activeSection.type === "services_grid" && (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        placeholder="Eyebrow"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        placeholder="Section H2 Heading"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <select
                        disabled={readOnly}
                        value={activeSection.columns}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            columns: Number(e.target.value) === 2 ? 2 : 3,
                          })
                        }
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      >
                        <option value={3}>3 Columns</option>
                        <option value={2}>2 Columns</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      disabled={readOnly}
                      value={activeSection.description}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          description: e.target.value,
                        })
                      }
                      placeholder="Section intro description"
                      className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md">
                        Service Cards ({activeSection.items.length})
                      </span>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              items: [
                                ...activeSection.items,
                                {
                                  id: `srv-${Date.now()}`,
                                  icon: "domain",
                                  badge: "New",
                                  title: "New Service Card",
                                  description: "Describe this offering...",
                                  bullets: [],
                                  ctaLabel: "Learn More",
                                  ctaHref: "/#contact",
                                },
                              ],
                            })
                          }
                          className="rounded border border-light-primary text-light-primary px-3 py-1 font-label text-label-sm"
                        >
                          + Add Card
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-3">
                      {activeSection.items.map((item, idx) => (
                        <div
                          key={item.id}
                          className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                        >
                          <input
                            type="text"
                            disabled={readOnly}
                            value={item.title}
                            onChange={(e) => {
                              const next = [...activeSection.items];
                              next[idx] = { ...item, title: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                items: next,
                              });
                            }}
                            placeholder="Card H3 Title"
                            className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              disabled={readOnly}
                              value={item.badge}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...item, badge: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Badge"
                              className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                            />
                            <input
                              type="text"
                              disabled={readOnly}
                              value={item.icon}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...item, icon: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Icon (desk, domain)"
                              className="w-32 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-mono text-label-sm"
                            />
                            {!readOnly && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    items: activeSection.items.filter(
                                      (x) => x.id !== item.id,
                                    ),
                                  })
                                }
                                className="px-2 text-light-error"
                              >
                                <span className="material-symbols-outlined text-[18px]">
                                  delete
                                </span>
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            disabled={readOnly}
                            value={item.description}
                            onChange={(e) => {
                              const next = [...activeSection.items];
                              next[idx] = { ...item, description: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                items: next,
                              });
                            }}
                            placeholder="Description"
                            className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={readOnly}
                            value={item.ctaLabel || ""}
                            onChange={(e) => {
                              const next = [...activeSection.items];
                              next[idx] = { ...item, ctaLabel: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                items: next,
                              });
                            }}
                            placeholder="CTA Label"
                            className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={readOnly}
                            value={item.ctaHref || ""}
                            onChange={(e) => {
                              const next = [...activeSection.items];
                              next[idx] = { ...item, ctaHref: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                items: next,
                              });
                            }}
                            placeholder="CTA URL"
                            className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection.type === "location_block" && (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        placeholder="Section Eyebrow"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        placeholder="Section H2 Heading"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md">
                        Locations ({activeSection.locations.length})
                      </span>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: [
                                ...activeSection.locations,
                                {
                                  id: `loc-${Date.now()}`,
                                  eyebrow: "Gurugram Hub",
                                  badge: "Move-In Ready",
                                  name: "New Hub Location",
                                  tagline: "",
                                  address: "Gurugram, Haryana",
                                  description: "",
                                  chips: ["250+ Seats"],
                                  imageUrl: "/images/hub-sector-32.jpg",
                                  imageAlt: "Gurugram coworking hub",
                                  imageCaption: "",
                                  ctaLabel: "Explore Hub",
                                  ctaHref: "/coworking",
                                },
                              ],
                            })
                          }
                          className="rounded border border-light-primary text-light-primary px-3 py-1 font-label text-label-sm"
                        >
                          + Add Location
                        </button>
                      )}
                    </div>
                    {activeSection.locations.map((loc, idx) => (
                      <div
                        key={loc.id}
                        className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                      >
                        <input
                          type="text"
                          disabled={readOnly}
                          value={loc.name}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = { ...loc, name: e.target.value };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="Location Name"
                          className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            disabled={readOnly}
                            value={loc.badge}
                            onChange={(e) => {
                              const next = [...activeSection.locations];
                              next[idx] = { ...loc, badge: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                locations: next,
                              });
                            }}
                            placeholder="Badge"
                            className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                          />
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  locations: activeSection.locations.filter(
                                    (x) => x.id !== loc.id,
                                  ),
                                })
                              }
                              className="px-2 text-light-error"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                delete
                              </span>
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          disabled={readOnly}
                          value={loc.address}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = { ...loc, address: e.target.value };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="Full Address"
                          className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <textarea
                          rows={2}
                          disabled={readOnly}
                          value={loc.description}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = { ...loc, description: e.target.value };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="Location description"
                          className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <input
                          type="text"
                          disabled={readOnly}
                          value={(loc.chips || []).join(", ")}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = {
                              ...loc,
                              chips: e.target.value
                                .split(",")
                                .map((c) => c.trim())
                                .filter(Boolean),
                            };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="Chips (comma separated)"
                          className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <div className="sm:col-span-2 flex gap-2">
                          <input
                            type="text"
                            disabled={readOnly}
                            value={loc.imageUrl}
                            onChange={(e) => {
                              const next = [...activeSection.locations];
                              next[idx] = { ...loc, imageUrl: e.target.value };
                              updateSection(activeSection.id, {
                                ...activeSection,
                                locations: next,
                              });
                            }}
                            placeholder="Image URL"
                            className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm"
                          />
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() =>
                                setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) => {
                                  const next = [...activeSection.locations];
                                  next[idx] = {
                                    ...loc,
                                    imageUrl: asset.url,
                                    imageAlt: asset.altText || loc.imageAlt,
                                    imageCaption: asset.caption || loc.imageCaption,
                                  };
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    locations: next,
                                  });
                                })
                              }
                              className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                            >
                              Media
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          disabled={readOnly}
                          value={loc.imageAlt}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = { ...loc, imageAlt: e.target.value };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="Image ALT text"
                          className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                        />
                        <input
                          type="text"
                          disabled={readOnly}
                          value={loc.ctaHref}
                          onChange={(e) => {
                            const next = [...activeSection.locations];
                            next[idx] = { ...loc, ctaHref: e.target.value };
                            updateSection(activeSection.id, {
                              ...activeSection,
                              locations: next,
                            });
                          }}
                          placeholder="CTA URL"
                          className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeSection.type === "testimonials" && (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        placeholder="Eyebrow"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        placeholder="Heading"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 font-label text-label-md">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={activeSection.useGlobal}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            useGlobal: e.target.checked,
                          })
                        }
                        className="rounded border-light-outline-variant text-light-primary"
                      />
                      <span>Use Global Testimonials ({globalTestimonials.length} configured in Website Settings)</span>
                    </label>

                    {!activeSection.useGlobal && (
                      <div className="flex flex-col gap-3">
                        <div className="flex justify-end">
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: [
                                    ...activeSection.items,
                                    {
                                      id: `t-${Date.now()}`,
                                      tag: "SECTOR 32",
                                      quote: "“Great workspace experience.”",
                                      author: "Client Name",
                                      role: "Founder, Company",
                                    },
                                  ],
                                })
                              }
                              className="rounded border border-light-primary text-light-primary px-3 py-1 font-label text-label-sm"
                            >
                              + Add Testimonial
                            </button>
                          )}
                        </div>
                        {activeSection.items.map((t, idx) => (
                          <div
                            key={t.id}
                            className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 grid grid-cols-1 sm:grid-cols-3 gap-2"
                          >
                            <input
                              type="text"
                              disabled={readOnly}
                              value={t.author}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...t, author: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Author"
                              className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                            />
                            <input
                              type="text"
                              disabled={readOnly}
                              value={t.role}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...t, role: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Role & Company"
                              className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={t.tag}
                                onChange={(e) => {
                                  const next = [...activeSection.items];
                                  next[idx] = { ...t, tag: e.target.value };
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    items: next,
                                  });
                                }}
                                placeholder="Hub Tag"
                                className="flex-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-mono text-label-sm"
                              />
                              {!readOnly && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(activeSection.id, {
                                      ...activeSection,
                                      items: activeSection.items.filter(
                                        (x) => x.id !== t.id,
                                      ),
                                    })
                                  }
                                  className="px-1.5 text-light-error"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    delete
                                  </span>
                                </button>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              disabled={readOnly}
                              value={t.quote}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...t, quote: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Quote"
                              className="sm:col-span-3 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSection.type === "faq" && (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        placeholder="Eyebrow"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        placeholder="Heading"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>
                    <div className="flex flex-wrap gap-5">
                      <label className="inline-flex items-center gap-2 font-label text-label-md">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={activeSection.useGlobal}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              useGlobal: e.target.checked,
                            })
                          }
                          className="rounded border-light-outline-variant text-light-primary"
                        />
                        <span>Use Global FAQs ({globalFaqs.length})</span>
                      </label>
                      <label className="inline-flex items-center gap-2 font-label text-label-md">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={activeSection.emitFaqSchema}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              ...activeSection,
                              emitFaqSchema: e.target.checked,
                            })
                          }
                          className="rounded border-light-outline-variant text-light-primary"
                        />
                        <span>Auto-emit FAQPage JSON-LD schema</span>
                      </label>
                    </div>

                    {!activeSection.useGlobal && (
                      <div className="flex flex-col gap-3">
                        <div className="flex justify-end">
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: [
                                    ...activeSection.items,
                                    {
                                      id: `faq-${Date.now()}`,
                                      question: `Q${activeSection.items.length + 1}: New Question`,
                                      answer: "Write a clear, concise answer...",
                                    },
                                  ],
                                })
                              }
                              className="rounded border border-light-primary text-light-primary px-3 py-1 font-label text-label-sm"
                            >
                              + Add FAQ Item
                            </button>
                          )}
                        </div>
                        {activeSection.items.map((item, idx) => (
                          <div
                            key={item.id}
                            className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2"
                          >
                            <div className="flex gap-2">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={item.question}
                                onChange={(e) => {
                                  const next = [...activeSection.items];
                                  next[idx] = { ...item, question: e.target.value };
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    items: next,
                                  });
                                }}
                                placeholder="Question"
                                className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                              />
                              {!readOnly && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(activeSection.id, {
                                      ...activeSection,
                                      items: activeSection.items.filter(
                                        (x) => x.id !== item.id,
                                      ),
                                    })
                                  }
                                  className="px-2 text-light-error"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    delete
                                  </span>
                                </button>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              disabled={readOnly}
                              value={item.answer}
                              onChange={(e) => {
                                const next = [...activeSection.items];
                                next[idx] = { ...item, answer: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  items: next,
                                });
                              }}
                              placeholder="Answer"
                              className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSection.type === "cta" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="sm:col-span-2 inline-flex items-center gap-2 font-label text-label-md">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={activeSection.showCalBooking}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            showCalBooking: e.target.checked,
                          })
                        }
                        className="rounded border-light-outline-variant text-light-primary"
                      />
                      <span>Embed live 15-Minute Cal.com Video Call Widget</span>
                    </label>
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.eyebrow}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          eyebrow: e.target.value,
                        })
                      }
                      placeholder="Eyebrow"
                      className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.heading}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          heading: e.target.value,
                        })
                      }
                      placeholder="CTA Heading"
                      className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <textarea
                      rows={2}
                      disabled={readOnly}
                      value={activeSection.description}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          description: e.target.value,
                        })
                      }
                      placeholder="Supporting text"
                      className="sm:col-span-2 rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.primaryCtaLabel}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          primaryCtaLabel: e.target.value,
                        })
                      }
                      placeholder="Primary Button Label"
                      className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.primaryCtaHref}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          primaryCtaHref: e.target.value,
                        })
                      }
                      placeholder="Primary Button URL"
                      className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                    />
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.secondaryCtaLabel}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          secondaryCtaLabel: e.target.value,
                        })
                      }
                      placeholder="Secondary Button Label"
                      className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      disabled={readOnly}
                      value={activeSection.secondaryCtaHref}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          ...activeSection,
                          secondaryCtaHref: e.target.value,
                        })
                      }
                      placeholder="Secondary Button URL"
                      className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                    />
                  </div>
                )}

                {activeSection.type === "rich_text" && (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.eyebrow}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            eyebrow: e.target.value,
                          })
                        }
                        placeholder="Eyebrow"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                      <input
                        type="text"
                        disabled={readOnly}
                        value={activeSection.heading}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            ...activeSection,
                            heading: e.target.value,
                          })
                        }
                        placeholder="Section Heading"
                        className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </div>

                    {!readOnly && (
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            ["heading", "+ H2 Heading", { id: "", type: "heading", level: 2, text: "Section Subheading" }],
                            ["h3", "+ H3 Heading", { id: "", type: "heading", level: 3, text: "Subsection Title" }],
                            ["paragraph", "+ Paragraph", { id: "", type: "paragraph", text: "" }],
                            ["list", "+ Bullet List", { id: "", type: "list", ordered: false, items: ["List item 1"] }],
                            ["quote", "+ Quote", { id: "", type: "quote", text: "" }],
                            ["image", "+ Image", { id: "", type: "image", url: "/images/hero-coworking.jpg", alt: "", caption: "" }],
                          ] as Array<[string, string, BlogBlock]>
                        ).map(([key, label, tpl]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() =>
                              updateSection(activeSection.id, {
                                ...activeSection,
                                blocks: [
                                  ...activeSection.blocks,
                                  {
                                    ...tpl,
                                    id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                  } as BlogBlock,
                                ],
                              })
                            }
                            className="rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary px-2.5 py-1 font-label text-label-sm"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col gap-3">
                      {activeSection.blocks.map((blk, bIdx) => (
                        <div
                          key={blk.id}
                          className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-label-sm uppercase text-light-primary">
                              {blk.type === "heading" ? `H${blk.level}` : blk.type}
                            </span>
                            {!readOnly && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    blocks: activeSection.blocks.filter(
                                      (x) => x.id !== blk.id,
                                    ),
                                  })
                                }
                                className="text-light-error text-label-sm font-label"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          {blk.type === "heading" && (
                            <input
                              type="text"
                              disabled={readOnly}
                              value={blk.text}
                              onChange={(e) => {
                                const next = [...activeSection.blocks];
                                next[bIdx] = { ...blk, text: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  blocks: next,
                                });
                              }}
                              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md"
                            />
                          )}
                          {(blk.type === "paragraph" || blk.type === "quote") && (
                            <textarea
                              rows={3}
                              disabled={readOnly}
                              value={blk.text}
                              onChange={(e) => {
                                const next = [...activeSection.blocks];
                                next[bIdx] = { ...blk, text: e.target.value };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  blocks: next,
                                });
                              }}
                              placeholder="Supports **bold** and *italic*"
                              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                            />
                          )}
                          {blk.type === "list" && (
                            <textarea
                              rows={3}
                              disabled={readOnly}
                              value={blk.items.join("\n")}
                              onChange={(e) => {
                                const next = [...activeSection.blocks];
                                next[bIdx] = {
                                  ...blk,
                                  items: e.target.value.split("\n"),
                                };
                                updateSection(activeSection.id, {
                                  ...activeSection,
                                  blocks: next,
                                });
                              }}
                              placeholder="One list item per line"
                              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                            />
                          )}
                          {blk.type === "image" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div className="sm:col-span-2 flex gap-2">
                                <input
                                  type="text"
                                  disabled={readOnly}
                                  value={blk.url}
                                  onChange={(e) => {
                                    const next = [...activeSection.blocks];
                                    next[bIdx] = { ...blk, url: e.target.value };
                                    updateSection(activeSection.id, {
                                      ...activeSection,
                                      blocks: next,
                                    });
                                  }}
                                  placeholder="Image URL"
                                  className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-body-sm"
                                />
                                {!readOnly && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMediaTarget(() => (asset: { url: string; altText: string; caption: string }) => {
                                        const next = [...activeSection.blocks];
                                        next[bIdx] = {
                                          ...blk,
                                          url: asset.url,
                                          alt: asset.altText || blk.alt,
                                          caption: asset.caption || blk.caption,
                                        };
                                        updateSection(activeSection.id, {
                                          ...activeSection,
                                          blocks: next,
                                        });
                                      })
                                    }
                                    className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                                  >
                                    Media
                                  </button>
                                )}
                              </div>
                              <input
                                type="text"
                                disabled={readOnly}
                                value={blk.alt}
                                onChange={(e) => {
                                  const next = [...activeSection.blocks];
                                  next[bIdx] = { ...blk, alt: e.target.value };
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    blocks: next,
                                  });
                                }}
                                placeholder="ALT text"
                                className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                              />
                              <input
                                type="text"
                                disabled={readOnly}
                                value={blk.caption || ""}
                                onChange={(e) => {
                                  const next = [...activeSection.blocks];
                                  next[bIdx] = { ...blk, caption: e.target.value };
                                  updateSection(activeSection.id, {
                                    ...activeSection,
                                    blocks: next,
                                  });
                                }}
                                placeholder="Caption"
                                className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-light-outline-variant p-10 text-center font-body text-body-md text-light-on-surface-variant">
                Select a section on the left or click <strong>Add Section</strong> above.
              </div>
            )}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(asset) => {
          if (mediaTarget) mediaTarget(asset);
        }}
      />
    </div>
  );
}

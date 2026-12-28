"use client";

import { useEffect, useState } from "react";
import type {
  FaqItem,
  InquirySubmission,
  NavigationSettings,
  PublicCmsUser,
  SiteGlobalSettings,
  TestimonialItem,
} from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

interface WebsiteSettingsManagerProps {
  user: PublicCmsUser;
  siteGlobal: SiteGlobalSettings;
  navigation: NavigationSettings;
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  onSaveSetting: (
    key: "site_global" | "navigation" | "global_testimonials" | "global_faqs",
    value: unknown,
  ) => Promise<boolean>;
}

export function WebsiteSettingsManager({
  user,
  siteGlobal,
  navigation,
  testimonials,
  faqs,
  onSaveSetting,
}: WebsiteSettingsManagerProps) {
  const canWriteGlobal = user.permissions.includes("settings:write_global");
  const canWriteContent = user.permissions.includes("settings:write_content");

  const [tab, setTab] = useState<
    "global" | "header" | "footer" | "testimonials_faqs" | "inquiries"
  >(canWriteGlobal ? "global" : "testimonials_faqs");
  const [globalDraft, setGlobalDraft] = useState(siteGlobal);
  const [navDraft, setNavDraft] = useState(navigation);
  const [testiDraft, setTestiDraft] = useState(testimonials);
  const [faqDraft, setFaqDraft] = useState(faqs);
  const [inquiries, setInquiries] = useState<InquirySubmission[]>([]);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  useEffect(() => setGlobalDraft(siteGlobal), [siteGlobal]);
  useEffect(() => setNavDraft(navigation), [navigation]);
  useEffect(() => setTestiDraft(testimonials), [testimonials]);
  useEffect(() => setFaqDraft(faqs), [faqs]);

  useEffect(() => {
    if (tab !== "inquiries") return;
    fetch("/api/inquiries")
      .then((r) => r.json())
      .then((d: { inquiries?: InquirySubmission[] }) =>
        setInquiries(d.inquiries || []),
      )
      .catch(() => {});
  }, [tab]);

  function moveItem<T>(list: T[], idx: number, dir: -1 | 1): T[] {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return list;
    const next = [...list];
    const [m] = next.splice(idx, 1);
    next.splice(target, 0, m);
    return next;
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Website Settings &amp; Global Content
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Manage global details, Header navigation, Footer links, reusable Testimonials &amp; FAQs, and Partner/Careers inquiries.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-2">
        {(
          [
            ["global", "Global Details", "tune"],
            ["header", "Header & Navigation", "menu"],
            ["footer", "Footer & Ecosystem", "web_asset_off"],
            ["testimonials_faqs", "Testimonials & FAQs", "quiz"],
            ["inquiries", "Partner & Careers Inbox", "mail"],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-label text-label-md ${
              tab === id
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Global Site Identity */}
      {tab === "global" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-label-sm mb-1">
                Brand Wordmark
              </label>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={globalDraft.brandName}
                onChange={(e) =>
                  setGlobalDraft({ ...globalDraft, brandName: e.target.value })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Brand Subtitle
              </label>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={globalDraft.brandSubtitle}
                onChange={(e) =>
                  setGlobalDraft({
                    ...globalDraft,
                    brandSubtitle: e.target.value,
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Canonical Site URL
              </label>
              <input
                type="url"
                disabled={!canWriteGlobal}
                value={globalDraft.siteUrl}
                onChange={(e) =>
                  setGlobalDraft({ ...globalDraft, siteUrl: e.target.value })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Default Fallback OG Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={globalDraft.defaultOgImage}
                  onChange={(e) =>
                    setGlobalDraft({
                      ...globalDraft,
                      defaultOgImage: e.target.value,
                    })
                  }
                  className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
                />
                {canWriteGlobal && (
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="rounded border border-light-primary text-light-primary px-3 py-2 font-label text-label-sm"
                  >
                    Media
                  </button>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block font-label text-label-sm mb-1">
                Default Meta Description
              </label>
              <textarea
                rows={2}
                disabled={!canWriteGlobal}
                value={globalDraft.defaultMetaDescription}
                onChange={(e) =>
                  setGlobalDraft({
                    ...globalDraft,
                    defaultMetaDescription: e.target.value,
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Corporate Office Address
              </label>
              <textarea
                rows={2}
                disabled={!canWriteGlobal}
                value={globalDraft.corporateOfficeAddress}
                onChange={(e) =>
                  setGlobalDraft({
                    ...globalDraft,
                    corporateOfficeAddress: e.target.value,
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Registered Office Address
              </label>
              <textarea
                rows={2}
                disabled={!canWriteGlobal}
                value={globalDraft.registeredOfficeAddress}
                onChange={(e) =>
                  setGlobalDraft({
                    ...globalDraft,
                    registeredOfficeAddress: e.target.value,
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-label text-label-sm mb-1">
                Footer Copyright Text
              </label>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={globalDraft.copyrightText}
                onChange={(e) =>
                  setGlobalDraft({
                    ...globalDraft,
                    copyrightText: e.target.value,
                  })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 font-label text-label-sm">
                <input
                  type="checkbox"
                  disabled={!canWriteGlobal}
                  checked={globalDraft.allowSeoManagerCustomCode}
                  onChange={(e) =>
                    setGlobalDraft({
                      ...globalDraft,
                      allowSeoManagerCustomCode: e.target.checked,
                    })
                  }
                />
                <span>
                  Allow SEO Managers to edit page-level Custom Head/Footer snippets
                </span>
              </label>
            </div>
          </div>

          {canWriteGlobal && (
            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  await onSaveSetting("site_global", globalDraft);
                  setSaving(false);
                }}
                className="rounded bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md"
              >
                {saving ? "Saving..." : "Save Global Settings"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Header & Navigation Builder */}
      {tab === "header" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md">
              Primary Header Navigation Menu
            </h3>
            {canWriteGlobal && (
              <button
                type="button"
                onClick={() =>
                  setNavDraft({
                    ...navDraft,
                    headerLinks: [
                      ...navDraft.headerLinks,
                      {
                        id: `nav-${Date.now()}`,
                        label: "New Link",
                        href: "/",
                        kind: "link",
                        enabled: true,
                      },
                    ],
                  })
                }
                className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
              >
                + Add Nav Link
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {navDraft.headerLinks.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={item.label}
                  onChange={(e) => {
                    const next = [...navDraft.headerLinks];
                    next[idx] = { ...item, label: e.target.value };
                    setNavDraft({ ...navDraft, headerLinks: next });
                  }}
                  className="md:col-span-3 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                />
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={item.href}
                  onChange={(e) => {
                    const next = [...navDraft.headerLinks];
                    next[idx] = { ...item, href: e.target.value };
                    setNavDraft({ ...navDraft, headerLinks: next });
                  }}
                  className="md:col-span-4 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-mono text-body-sm"
                />
                <select
                  disabled={!canWriteGlobal}
                  value={item.kind}
                  onChange={(e) => {
                    const next = [...navDraft.headerLinks];
                    next[idx] = {
                      ...item,
                      kind:
                        e.target.value === "offerings_dropdown"
                          ? "offerings_dropdown"
                          : "link",
                    };
                    setNavDraft({ ...navDraft, headerLinks: next });
                  }}
                  className="md:col-span-2 rounded border border-light-outline-variant bg-light-surface px-2 py-1.5 font-body text-body-sm"
                >
                  <option value="link">Standard Link</option>
                  <option value="offerings_dropdown">Offerings Mega-Menu</option>
                </select>
                <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                  <label className="inline-flex items-center gap-1 font-label text-label-sm">
                    <input
                      type="checkbox"
                      disabled={!canWriteGlobal}
                      checked={item.enabled}
                      onChange={(e) => {
                        const next = [...navDraft.headerLinks];
                        next[idx] = { ...item, enabled: e.target.checked };
                        setNavDraft({ ...navDraft, headerLinks: next });
                      }}
                    />
                    <span>Show</span>
                  </label>
                  {canWriteGlobal && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setNavDraft({
                            ...navDraft,
                            headerLinks: moveItem(navDraft.headerLinks, idx, -1),
                          })
                        }
                        className="p-1 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNavDraft({
                            ...navDraft,
                            headerLinks: moveItem(navDraft.headerLinks, idx, 1),
                          })
                        }
                        className="p-1 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNavDraft({
                            ...navDraft,
                            headerLinks: navDraft.headerLinks.filter(
                              (x) => x.id !== item.id,
                            ),
                          })
                        }
                        className="p-1 text-light-error"
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
            <div>
              <label className="block font-label text-label-sm mb-1">
                Primary Header CTA Label
              </label>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={navDraft.headerCtaLabel}
                onChange={(e) =>
                  setNavDraft({ ...navDraft, headerCtaLabel: e.target.value })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Primary Header CTA URL
              </label>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={navDraft.headerCtaHref}
                onChange={(e) =>
                  setNavDraft({ ...navDraft, headerCtaHref: e.target.value })
                }
                className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
              />
            </div>
          </div>

          {canWriteGlobal && (
            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  await onSaveSetting("navigation", navDraft);
                  setSaving(false);
                }}
                className="rounded bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md"
              >
                {saving ? "Saving..." : "Save Header & Navigation"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Footer & Ecosystem */}
      {tab === "footer" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-5">
          <div>
            <h3 className="font-title text-title-md mb-2">
              Footer Relevant Links Column
            </h3>
            <div className="flex flex-col gap-2">
              {navDraft.footerRelevantLinks.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    disabled={!canWriteGlobal}
                    value={item.label}
                    onChange={(e) => {
                      const next = [...navDraft.footerRelevantLinks];
                      next[idx] = { ...item, label: e.target.value };
                      setNavDraft({ ...navDraft, footerRelevantLinks: next });
                    }}
                    className="sm:col-span-5 rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                  />
                  <input
                    type="text"
                    disabled={!canWriteGlobal}
                    value={item.href}
                    onChange={(e) => {
                      const next = [...navDraft.footerRelevantLinks];
                      next[idx] = { ...item, href: e.target.value };
                      setNavDraft({ ...navDraft, footerRelevantLinks: next });
                    }}
                    className="sm:col-span-5 rounded border border-light-outline-variant px-3 py-1.5 font-mono text-body-sm"
                  />
                  <div className="sm:col-span-2 flex items-center justify-end gap-2">
                    <input
                      type="checkbox"
                      disabled={!canWriteGlobal}
                      checked={item.enabled}
                      onChange={(e) => {
                        const next = [...navDraft.footerRelevantLinks];
                        next[idx] = { ...item, enabled: e.target.checked };
                        setNavDraft({ ...navDraft, footerRelevantLinks: next });
                      }}
                    />
                    {canWriteGlobal && (
                      <button
                        type="button"
                        onClick={() =>
                          setNavDraft({
                            ...navDraft,
                            footerRelevantLinks:
                              navDraft.footerRelevantLinks.filter(
                                (x) => x.id !== item.id,
                              ),
                          })
                        }
                        className="text-light-error"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {canWriteGlobal && (
                <button
                  type="button"
                  onClick={() =>
                    setNavDraft({
                      ...navDraft,
                      footerRelevantLinks: [
                        ...navDraft.footerRelevantLinks,
                        {
                          id: `fr-${Date.now()}`,
                          label: "New Footer Link",
                          href: "/",
                          enabled: true,
                        },
                      ],
                    })
                  }
                  className="self-start rounded border border-light-primary text-light-primary px-3 py-1 font-label text-label-sm mt-1"
                >
                  + Add Footer Link
                </button>
              )}
            </div>
          </div>

          {canWriteGlobal && (
            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  await onSaveSetting("navigation", navDraft);
                  setSaving(false);
                }}
                className="rounded bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md"
              >
                {saving ? "Saving..." : "Save Footer Links"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Global Testimonials & FAQs */}
      {tab === "testimonials_faqs" && (
        <div className="grid grid-cols-1 gap-6">
          {/* Global FAQs */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title text-title-md">
                Global FAQs ({faqDraft.length}) — Shown on Home &amp; Reusable in Page Builder
              </h3>
              {canWriteContent && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFaqDraft([
                        ...faqDraft,
                        {
                          id: `faq-${Date.now()}`,
                          question: `Q${faqDraft.length + 1}: New Question`,
                          answer: "Answer...",
                        },
                      ])
                    }
                    className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                  >
                    + Add FAQ
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      await onSaveSetting("global_faqs", faqDraft);
                      setSaving(false);
                    }}
                    className="rounded bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
                  >
                    Save FAQs
                  </button>
                </div>
              )}
            </div>

            {faqDraft.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={!canWriteContent}
                    value={item.question}
                    onChange={(e) => {
                      const next = [...faqDraft];
                      next[idx] = { ...item, question: e.target.value };
                      setFaqDraft(next);
                    }}
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                  />
                  {canWriteContent && (
                    <>
                      <button
                        type="button"
                        onClick={() => setFaqDraft(moveItem(faqDraft, idx, -1))}
                        className="px-2 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqDraft(moveItem(faqDraft, idx, 1))}
                        className="px-2 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFaqDraft(faqDraft.filter((x) => x.id !== item.id))
                        }
                        className="px-2 text-light-error"
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
                <textarea
                  rows={2}
                  disabled={!canWriteContent}
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...faqDraft];
                    next[idx] = { ...item, answer: e.target.value };
                    setFaqDraft(next);
                  }}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
                />
              </div>
            ))}
          </div>

          {/* Global Testimonials */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title text-title-md">
                Global Testimonials ({testiDraft.length})
              </h3>
              {canWriteContent && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTestiDraft([
                        ...testiDraft,
                        {
                          id: `testi-${Date.now()}`,
                          tag: "SECTOR 32",
                          quote: "“Client testimonial quote...”",
                          author: "Client Name",
                          role: "Role, Company",
                        },
                      ])
                    }
                    className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
                  >
                    + Add Testimonial
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      await onSaveSetting("global_testimonials", testiDraft);
                      setSaving(false);
                    }}
                    className="rounded bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
                  >
                    Save Testimonials
                  </button>
                </div>
              )}
            </div>

            {testiDraft.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2"
              >
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={item.author}
                  onChange={(e) => {
                    const next = [...testiDraft];
                    next[idx] = { ...item, author: e.target.value };
                    setTestiDraft(next);
                  }}
                  placeholder="Author"
                  className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                />
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={item.role}
                  onChange={(e) => {
                    const next = [...testiDraft];
                    next[idx] = { ...item, role: e.target.value };
                    setTestiDraft(next);
                  }}
                  placeholder="Role"
                  className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    disabled={!canWriteContent}
                    value={item.tag}
                    onChange={(e) => {
                      const next = [...testiDraft];
                      next[idx] = { ...item, tag: e.target.value };
                      setTestiDraft(next);
                    }}
                    placeholder="Tag"
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-mono text-label-sm"
                  />
                  {canWriteContent && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setTestiDraft(moveItem(testiDraft, idx, -1))
                        }
                        className="px-2 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setTestiDraft(moveItem(testiDraft, idx, 1))
                        }
                        className="px-2 rounded border border-light-outline-variant bg-light-surface"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setTestiDraft(
                            testiDraft.filter((x) => x.id !== item.id),
                          )
                        }
                        className="px-1.5 text-light-error"
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
                <textarea
                  rows={2}
                  disabled={!canWriteContent}
                  value={item.quote}
                  onChange={(e) => {
                    const next = [...testiDraft];
                    next[idx] = { ...item, quote: e.target.value };
                    setTestiDraft(next);
                  }}
                  className="sm:col-span-3 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Partner & Careers Inquiries Inbox */}
      {tab === "inquiries" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {inquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    No Partner or Careers form submissions yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="px-4 py-3 font-mono text-label-sm uppercase text-light-primary">
                      {inq.source}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm">
                      <div className="font-semibold text-light-on-surface">
                        {inq.name}
                      </div>
                      <div className="text-light-on-surface-variant">
                        {inq.email} · {inq.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant max-w-md">
                      {inq.notes || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm text-light-on-surface-variant">
                      {new Date(inq.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(asset) =>
          setGlobalDraft({ ...globalDraft, defaultOgImage: asset.url })
        }
      />
    </div>
  );
}

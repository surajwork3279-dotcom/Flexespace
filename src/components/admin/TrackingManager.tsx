"use client";

import { useEffect, useState } from "react";
import { validateTrackingSettings } from "@/lib/seo/html-validator";
import type { PublicCmsUser, TrackingSettings } from "@/lib/types";

interface TrackingManagerProps {
  user: PublicCmsUser;
  tracking: TrackingSettings;
  onSaveTracking: (next: TrackingSettings) => Promise<boolean>;
}

export function TrackingManager({
  user,
  tracking,
  onSaveTracking,
}: TrackingManagerProps) {
  const [draft, setDraft] = useState<TrackingSettings>(tracking);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(tracking);
  }, [tracking]);

  const canWrite = user.permissions.includes("tracking:write");
  const canCustomScripts = user.permissions.includes("tracking:custom_scripts");
  const validation = validateTrackingSettings(draft);

  async function handleSave() {
    setSaving(true);
    await onSaveTracking(draft);
    setSaving(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Tracking &amp; Integrations
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage GTM, GA4, Google Ads, Meta Pixel, search verification tags, and approved scripts. Strictly excluded from <code>/admin</code> routes.
          </p>
        </div>
        {canWrite && (
          <button
            type="button"
            disabled={saving || !validation.valid}
            onClick={() => void handleSave()}
            className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2.5 font-label text-label-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Tracking Config"}
          </button>
        )}
      </div>

      {(!validation.valid || validation.warnings.length > 0) && (
        <div
          className={`rounded-lg border p-4 text-body-sm ${
            !validation.valid
              ? "bg-light-error-container border-light-error/40 text-light-on-error-container"
              : "bg-amber-50 border-amber-300 text-amber-900"
          }`}
        >
          {validation.errors.map((e, i) => (
            <div key={`e-${i}`}>• Error: {e}</div>
          ))}
          {validation.warnings.map((w, i) => (
            <div key={`w-${i}`}>• Notice: {w}</div>
          ))}
        </div>
      )}

      {/* Structured Tag Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* GTM */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">
              Google Tag Manager (GTM)
            </h3>
            <label className="inline-flex items-center gap-2 font-label text-label-sm">
              <input
                type="checkbox"
                disabled={!canWrite}
                checked={draft.gtmEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, gtmEnabled: e.target.checked })
                }
              />
              <span>{draft.gtmEnabled ? "Enabled" : "Disabled"}</span>
            </label>
          </div>
          <input
            type="text"
            disabled={!canWrite}
            value={draft.gtmContainerId}
            onChange={(e) =>
              setDraft({ ...draft, gtmContainerId: e.target.value })
            }
            placeholder="GTM-XXXXXXX"
            className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
          />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Injects GTM head script + body noscript iframe automatically on public pages.
          </p>
        </div>

        {/* GA4 */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">
              Google Analytics 4 (GA4)
            </h3>
            <label className="inline-flex items-center gap-2 font-label text-label-sm">
              <input
                type="checkbox"
                disabled={!canWrite}
                checked={draft.ga4Enabled}
                onChange={(e) =>
                  setDraft({ ...draft, ga4Enabled: e.target.checked })
                }
              />
              <span>{draft.ga4Enabled ? "Enabled" : "Disabled"}</span>
            </label>
          </div>
          <input
            type="text"
            disabled={!canWrite}
            value={draft.ga4MeasurementId}
            onChange={(e) =>
              setDraft({ ...draft, ga4MeasurementId: e.target.value })
            }
            placeholder="G-XXXXXXXXXX"
            className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
          />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Direct gtag.js measurement stream for GA4 property analytics.
          </p>
        </div>

        {/* Google Ads */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">
              Google Ads Conversion Tag
            </h3>
            <label className="inline-flex items-center gap-2 font-label text-label-sm">
              <input
                type="checkbox"
                disabled={!canWrite}
                checked={draft.googleAdsEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, googleAdsEnabled: e.target.checked })
                }
              />
              <span>{draft.googleAdsEnabled ? "Enabled" : "Disabled"}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              disabled={!canWrite}
              value={draft.googleAdsConversionId}
              onChange={(e) =>
                setDraft({ ...draft, googleAdsConversionId: e.target.value })
              }
              placeholder="AW-123456789"
              className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
            />
            <input
              type="text"
              disabled={!canWrite}
              value={draft.googleAdsConversionLabel}
              onChange={(e) =>
                setDraft({ ...draft, googleAdsConversionLabel: e.target.value })
              }
              placeholder="Optional Conversion Label"
              className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
            />
          </div>
        </div>

        {/* Meta Pixel */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">
              Meta Pixel (Facebook / Instagram Ads)
            </h3>
            <label className="inline-flex items-center gap-2 font-label text-label-sm">
              <input
                type="checkbox"
                disabled={!canWrite}
                checked={draft.metaPixelEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, metaPixelEnabled: e.target.checked })
                }
              />
              <span>{draft.metaPixelEnabled ? "Enabled" : "Disabled"}</span>
            </label>
          </div>
          <input
            type="text"
            disabled={!canWrite}
            value={draft.metaPixelId}
            onChange={(e) =>
              setDraft({ ...draft, metaPixelId: e.target.value })
            }
            placeholder="123456789012345"
            className="rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
          />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            10–20 digit numeric Pixel ID with automatic noscript fallback.
          </p>
        </div>
      </div>

      {/* Verification Tags */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-label text-label-sm mb-1">
            Google Search Console Verification Content
          </label>
          <input
            type="text"
            disabled={!canWrite}
            value={draft.googleSiteVerification}
            onChange={(e) =>
              setDraft({ ...draft, googleSiteVerification: e.target.value })
            }
            placeholder="Verification token only (emits <meta name='google-site-verification' />)"
            className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">
            Bing Webmaster Verification Content
          </label>
          <input
            type="text"
            disabled={!canWrite}
            value={draft.bingSiteVerification}
            onChange={(e) =>
              setDraft({ ...draft, bingSiteVerification: e.target.value })
            }
            placeholder="Verification token only (emits <meta name='msvalidate.01' />)"
            className="w-full rounded border border-light-outline-variant px-3 py-2 font-mono text-body-sm"
          />
        </div>
      </div>

      {/* Approved Custom Tracking Tags (Admin Only) */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-title text-title-md text-light-on-surface">
              Other Approved Tracking Tags (e.g., Clarity, LinkedIn Insight)
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {canCustomScripts
                ? "Admin-only controlled custom tracking snippets with tag validation."
                : "Read-only: only Admin accounts can add or edit raw custom tracking snippets."}
            </p>
          </div>
          {canCustomScripts && (
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  approvedCustomTags: [
                    ...(draft.approvedCustomTags || []),
                    {
                      id: `tag-${Date.now()}`,
                      name: "New Approved Tag",
                      placement: "head",
                      code: "",
                      enabled: false,
                      approvedBy: user.username,
                      updatedAt: new Date().toISOString(),
                    },
                  ],
                })
              }
              className="rounded border border-light-primary text-light-primary px-3 py-1.5 font-label text-label-sm"
            >
              + Add Approved Tag
            </button>
          )}
        </div>

        {(draft.approvedCustomTags || []).map((tag, idx) => (
          <div
            key={tag.id}
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                disabled={!canCustomScripts}
                value={tag.name}
                onChange={(e) => {
                  const next = [...draft.approvedCustomTags];
                  next[idx] = { ...tag, name: e.target.value };
                  setDraft({ ...draft, approvedCustomTags: next });
                }}
                className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              />
              <select
                disabled={!canCustomScripts}
                value={tag.placement}
                onChange={(e) => {
                  const next = [...draft.approvedCustomTags];
                  next[idx] = {
                    ...tag,
                    placement: e.target.value as "head" | "body_start" | "body_end",
                  };
                  setDraft({ ...draft, approvedCustomTags: next });
                }}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              >
                <option value="head">&lt;head&gt;</option>
                <option value="body_start">Start of &lt;body&gt;</option>
                <option value="body_end">End of &lt;body&gt;</option>
              </select>
              <label className="inline-flex items-center gap-1.5 font-label text-label-sm">
                <input
                  type="checkbox"
                  disabled={!canCustomScripts}
                  checked={tag.enabled}
                  onChange={(e) => {
                    const next = [...draft.approvedCustomTags];
                    next[idx] = { ...tag, enabled: e.target.checked };
                    setDraft({ ...draft, approvedCustomTags: next });
                  }}
                />
                <span>Enabled</span>
              </label>
              {canCustomScripts && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      approvedCustomTags: draft.approvedCustomTags.filter(
                        (x) => x.id !== tag.id,
                      ),
                    })
                  }
                  className="text-light-error font-label text-label-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <textarea
              rows={3}
              disabled={!canCustomScripts}
              value={tag.code}
              onChange={(e) => {
                const next = [...draft.approvedCustomTags];
                next[idx] = { ...tag, code: e.target.value };
                setDraft({ ...draft, approvedCustomTags: next });
              }}
              placeholder="Paste approved vendor script tag..."
              className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

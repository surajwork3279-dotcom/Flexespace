"use client";

import { useState } from "react";
import type { RedirectStatusCode } from "@/lib/types";

interface RedirectPromptModalProps {
  open: boolean;
  mode: "slug_change" | "unpublish" | "delete";
  oldPath: string;
  newPath?: string;
  entityTitle: string;
  onCancel: () => void;
  onConfirm: (options: {
    createRedirect: boolean;
    statusCode: RedirectStatusCode;
    targetUrl: string;
  }) => void;
}

export function RedirectPromptModal({
  open,
  mode,
  oldPath,
  newPath,
  entityTitle,
  onCancel,
  onConfirm,
}: RedirectPromptModalProps) {
  const [createRedirect, setCreateRedirect] = useState(true);
  const [statusCode, setStatusCode] = useState<RedirectStatusCode>(
    mode === "unpublish" ? 302 : 301,
  );
  const [targetUrl, setTargetUrl] = useState(newPath || "/");
  const [confirmSlug, setConfirmSlug] = useState("");

  if (!open) return null;

  const needsTypedConfirm = mode === "delete";
  const canSubmit = !needsTypedConfirm || confirmSlug.trim() === oldPath;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="URL Redirect Safeguard"
    >
      <div className="w-full max-w-lg bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 shadow-ambient">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">
                {mode === "delete" ? "warning" : "alt_route"}
              </span>
            </span>
            <div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {mode === "slug_change"
                  ? "Published URL Changed — Create Redirect?"
                  : mode === "unpublish"
                    ? "Unpublish Live Page?"
                    : "Confirm Permanent Page Deletion"}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {entityTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-light-on-surface-variant hover:text-light-on-surface"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 font-body text-body-sm text-light-on-surface-variant">
          {mode === "slug_change" ? (
            <>
              Changing a published URL from{" "}
              <code className="font-mono text-light-on-surface">{oldPath}</code>{" "}
              to{" "}
              <code className="font-mono text-light-primary">{newPath}</code>{" "}
              without a redirect will cause 404 errors and lose search rankings.
            </>
          ) : (
            <>
              <code className="font-mono text-light-on-surface">{oldPath}</code>{" "}
              is currently live. Setting up a redirect preserves backlinks and prevents visitor 404 errors.
            </>
          )}
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={createRedirect}
            onChange={(e) => setCreateRedirect(e.target.checked)}
            className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          <span className="font-label text-label-md text-light-on-surface">
            Automatically create a redirect in Redirect Manager (Recommended)
          </span>
        </label>

        {createRedirect && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                Redirect Type
              </label>
              <select
                value={statusCode}
                onChange={(e) =>
                  setStatusCode(Number(e.target.value) === 302 ? 302 : 301)
                }
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              >
                <option value={301}>301 Permanent</option>
                <option value={302}>302 Temporary</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                Destination URL
              </label>
              <input
                type="text"
                value={mode === "slug_change" ? newPath || "/" : targetUrl}
                readOnly={mode === "slug_change"}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="/coworking"
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-sm"
              />
            </div>
          </div>
        )}

        {needsTypedConfirm && (
          <div className="rounded-md bg-light-error-container/60 border border-light-error/30 p-3.5 flex flex-col gap-2">
            <label className="font-label text-label-md text-light-error">
              Type <code className="font-mono">{oldPath}</code> to confirm deletion:
            </label>
            <input
              type="text"
              value={confirmSlug}
              onChange={(e) => setConfirmSlug(e.target.value)}
              placeholder={oldPath}
              className="w-full rounded border border-light-error/40 bg-light-surface px-3 py-2 font-mono text-body-sm"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-light-outline-variant bg-light-surface px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() =>
              onConfirm({
                createRedirect,
                statusCode,
                targetUrl: mode === "slug_change" ? newPath || "/" : targetUrl,
              })
            }
            className={`rounded px-5 py-2 font-label text-label-md text-light-on-primary disabled:opacity-40 ${
              mode === "delete"
                ? "bg-light-error hover:opacity-90"
                : "bg-light-primary hover:bg-light-primary-hover"
            }`}
          >
            {mode === "delete"
              ? "Confirm Delete"
              : mode === "unpublish"
                ? "Unpublish Page"
                : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

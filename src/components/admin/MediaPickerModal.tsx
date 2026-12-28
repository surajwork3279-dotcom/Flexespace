"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/types";

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: { url: string; altText: string; caption: string }) => void;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError("");
    fetch("/api/media")
      .then((r) => r.json())
      .then((data: { assets?: MediaAsset[] }) => {
        if (active) setAssets(data.assets || []);
      })
      .catch(() => {
        if (active) setError("Could not load Media Library.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: MediaAsset;
        error?: string;
      };
      if (!res.ok || !data.asset) {
        setError(data.error || "Upload failed.");
        return;
      }
      setAssets((prev) => [data.asset!, ...prev]);
      onSelect({
        url: data.asset.url,
        altText: data.asset.altText || data.asset.title,
        caption: data.asset.caption || "",
      });
      onClose();
    } catch {
      setError("Network error while uploading.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.filename.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Select Image from Media Library"
    >
      <div className="w-full max-w-4xl max-h-[85vh] bg-light-surface border border-light-outline-variant rounded-lg flex flex-col overflow-hidden shadow-ambient">
        <div className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Media Library Picker
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Choose an existing image (inherits saved ALT text &amp; caption) or upload a new file.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2 min-h-10 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">
                upload
              </span>
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface flex items-center justify-center"
              aria-label="Close modal"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <div className="px-6 py-3 bg-light-surface-container-low border-b border-light-outline-variant">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename, title, or ALT text..."
            className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          />
          {error && (
            <p className="mt-2 font-body text-body-sm text-light-error">
              {error}
            </p>
          )}
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              Loading media assets...
            </p>
          ) : filtered.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              No matching images found. Upload a new image above.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect({
                      url: asset.url,
                      altText: asset.altText || asset.title,
                      caption: asset.caption || "",
                    });
                    onClose();
                  }}
                  className="group text-left rounded-lg border border-light-outline-variant hover:border-light-primary overflow-hidden bg-light-surface flex flex-col transition-colors"
                >
                  <div className="w-full h-28 bg-light-surface-container-low overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.filename}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-on-surface truncate">
                      {asset.title || asset.filename}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant truncate">
                      {asset.altText ? `ALT: ${asset.altText}` : "No ALT text"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

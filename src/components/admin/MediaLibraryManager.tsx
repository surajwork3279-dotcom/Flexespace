"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaAsset, PublicCmsUser } from "@/lib/types";

interface MediaLibraryManagerProps {
  user: PublicCmsUser;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function MediaLibraryManager({
  user,
  onNotify,
}: MediaLibraryManagerProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "missing_alt" | "featured" | "unused">("all");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const canWrite = user.permissions.includes("media:write");
  const canForceDelete = user.permissions.includes("media:force_delete");

  async function loadMedia() {
    const res = await fetch("/api/media");
    if (res.ok) {
      const d = (await res.json()) as { assets?: MediaAsset[] };
      const list = d.assets || [];
      setAssets(list);
      if (selected) {
        const refreshed = list.find((a) => a.id === selected.id) || null;
        setSelected(refreshed);
      }
    }
  }

  useEffect(() => {
    void loadMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        onNotify(data.error || "Upload failed.", true);
        return;
      }
      await loadMedia();
      onNotify(`Uploaded ${files.length} image(s) to Media Library.`);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSaveAsset() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/media/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: selected.filename,
          title: selected.title,
          altText: selected.altText,
          caption: selected.caption,
          isFeatured: selected.isFeatured,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: MediaAsset;
        error?: string;
      };
      if (!res.ok || !data.asset) {
        onNotify(data.error || "Failed to update media asset.", true);
        return;
      }
      await loadMedia();
      onNotify("Media metadata & ALT text saved.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(asset: MediaAsset) {
    let force = false;
    if ((asset.usageCount || 0) > 0) {
      if (!canForceDelete) {
        onNotify(
          `This image is used in ${asset.usageCount} place(s). Only Admins can force-delete in-use images.`,
          true,
        );
        return;
      }
      if (
        !window.confirm(
          `Warning: "${asset.filename}" is currently referenced in ${asset.usageCount} place(s). Force delete anyway?`,
        )
      ) {
        return;
      }
      force = true;
    } else if (!window.confirm(`Delete "${asset.filename}" permanently?`)) {
      return;
    }

    const res = await fetch(
      `/api/media/${asset.id}${force ? "?force=true" : ""}`,
      { method: "DELETE" },
    );
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      onNotify(data.error || "Could not delete image.", true);
      return;
    }
    setSelected(null);
    await loadMedia();
    onNotify("Image deleted from Media Library.");
  }

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      a.filename.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (filter === "missing_alt") return !a.altText.trim();
    if (filter === "featured") return a.isFeatured;
    if (filter === "unused") return (a.usageCount || 0) === 0;
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Media Library ({assets.length} assets)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Upload, organize, rename uploaded files safely, manage SEO ALT text &amp; captions, and track asset usage.
          </p>
        </div>
        {canWrite && (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files)}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-4 py-2.5 font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[20px]">
                cloud_upload
              </span>
              <span>{uploading ? "Uploading..." : "Upload Images"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename, title, or ALT text..."
          className="flex-1 min-w-[220px] rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-sm"
        />
        {(
          [
            ["all", "All"],
            ["missing_alt", "Missing ALT"],
            ["featured", "Featured"],
            ["unused", "Unused"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-full px-3.5 py-1.5 font-label text-label-sm ${
              filter === k
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant text-light-on-surface-variant"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grid */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4 content-start">
          {filtered.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => setSelected({ ...asset })}
              className={`text-left rounded-lg border overflow-hidden bg-light-surface transition-colors ${
                selected?.id === asset.id
                  ? "border-light-primary ring-2 ring-light-primary/20"
                  : "border-light-outline-variant hover:border-light-primary"
              }`}
            >
              <div className="relative h-32 bg-light-surface-container-low">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.altText || asset.filename}
                  className="w-full h-full object-cover"
                />
                {!asset.altText.trim() && (
                  <span className="absolute top-2 left-2 rounded bg-amber-500 text-white px-1.5 py-0.5 font-mono text-[10px]">
                    NO ALT
                  </span>
                )}
                {asset.isFeatured && (
                  <span className="absolute top-2 right-2 rounded bg-light-primary text-white px-1.5 py-0.5 font-mono text-[10px]">
                    FEATURED
                  </span>
                )}
              </div>
              <div className="p-2.5 flex flex-col gap-0.5">
                <span className="font-label text-label-md text-light-on-surface truncate">
                  {asset.title || asset.filename}
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  Used in {asset.usageCount ?? 0} place(s)
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Details Drawer */}
        <div className="lg:col-span-4">
          {selected ? (
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5 sticky top-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.url}
                alt={selected.altText || selected.filename}
                className="w-full h-44 object-cover rounded border border-light-outline-variant"
              />
              <div className="font-mono text-label-sm text-light-on-surface-variant break-all">
                URL: {selected.url} · {Math.round(selected.sizeBytes / 1024)} KB
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  File Name {selected.folder !== "uploads" && "(Bundled static file)"}
                </label>
                <input
                  type="text"
                  disabled={!canWrite || selected.folder !== "uploads"}
                  value={selected.filename}
                  onChange={(e) =>
                    setSelected({ ...selected, filename: e.target.value })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-mono text-body-sm disabled:bg-light-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Display Title
                </label>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={selected.title}
                  onChange={(e) =>
                    setSelected({ ...selected, title: e.target.value })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  SEO ALT Text
                </label>
                <textarea
                  rows={2}
                  disabled={!canWrite}
                  value={selected.altText}
                  onChange={(e) =>
                    setSelected({ ...selected, altText: e.target.value })
                  }
                  placeholder="Describe the image for search engines and screen readers"
                  className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Caption
                </label>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={selected.caption}
                  onChange={(e) =>
                    setSelected({ ...selected, caption: e.target.value })
                  }
                  className="w-full rounded border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-label text-label-sm">
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={selected.isFeatured}
                  onChange={(e) =>
                    setSelected({ ...selected, isFeatured: e.target.checked })
                  }
                />
                <span>Mark as Featured Image</span>
              </label>

              {(selected.usedIn?.length || 0) > 0 && (
                <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-2.5 text-body-sm">
                  <strong className="font-label text-label-sm">
                    Referenced in:
                  </strong>
                  <ul className="mt-1 space-y-0.5 font-body text-body-sm text-light-on-surface-variant">
                    {selected.usedIn!.map((u, i) => (
                      <li key={i}>
                        • [{u.entityType}] {u.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {canWrite && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => void handleDelete(selected)}
                    className="rounded border border-light-error text-light-error px-3 py-2 font-label text-label-sm"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveAsset()}
                    className="rounded bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md"
                  >
                    {saving ? "Saving..." : "Save Metadata"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-light-outline-variant p-8 text-center font-body text-body-sm text-light-on-surface-variant">
              Select an image on the left to edit its filename, ALT text, caption, featured status, or inspect where it is used.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

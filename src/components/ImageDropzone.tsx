"use client";

import { useRef, useState } from "react";

interface ImageDropzoneProps {
  onUploaded: (urls: { url: string; filename: string }[]) => void;
  multiple?: boolean;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

export function ImageDropzone({
  onUploaded,
  multiple = false,
  label = "Drag & drop images here, or click to browse",
  sublabel = "JPG, PNG, WebP, or AVIF up to 10 MB",
  compact = false,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).slice(0, multiple ? 10 : 1);
    setUploading(true);
    setError("");

    const results: { url: string; filename: string }[] = [];
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as {
          ok?: boolean;
          url?: string;
          filename?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Upload failed");
        }
        results.push({ url: data.url, filename: file.name });
      }
      if (results.length > 0) {
        onUploaded(results);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload image(s).",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          void processFiles(e.dataTransfer.files);
        }}
        className={`w-full rounded-lg border-2 border-dashed cursor-pointer transition-colors duration-state-change flex flex-col items-center justify-center text-center gap-gutter-xs ${
          compact ? "p-gutter-md" : "p-gutter-lg"
        } ${
          isDragging
            ? "border-primary bg-primary-container text-on-primary-container"
            : "border-outline-variant/60 bg-surface-container-low hover:border-primary hover:bg-primary-container/30 text-on-surface"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={(e) => void processFiles(e.target.files)}
        />
        <span
          className="material-symbols-outlined text-headline-sm text-primary"
          aria-hidden="true"
        >
          {uploading ? "hourglass_top" : "cloud_upload"}
        </span>
        <span className="font-label text-label-lg text-on-surface">
          {uploading ? "Uploading image..." : label}
        </span>
        <span className="font-mono text-mono-sm text-on-surface-variant">
          {sublabel}
        </span>
      </div>
      {error && (
        <span
          role="alert"
          className="font-body text-body-sm text-error"
        >
          {error}
        </span>
      )}
    </div>
  );
}

import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  ensureUploadsDir,
  recordAuditLog,
  registerMediaAsset,
  UPLOADS_DIR,
} from "@/lib/store";

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

export async function POST(request: Request) {
  const auth = await requirePermission("media:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "");
    const caption = String(formData.get("caption") || "");
    const title = String(formData.get("title") || "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 },
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image exceeds the 10 MB size limit." },
        { status: 400 },
      );
    }

    const extFromMime = ALLOWED_MIME_EXTENSIONS[file.type.toLowerCase()];
    const rawExt = path.extname(file.name).toLowerCase();
    const ext =
      extFromMime ||
      ([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"].includes(
        rawExt,
      )
        ? rawExt === ".jpeg"
          ? ".jpg"
          : rawExt
        : null);

    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported image type. Use JPG, PNG, WebP, GIF, AVIF, or SVG." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    await ensureUploadsDir();
    await fs.writeFile(path.join(UPLOADS_DIR, safeName), buffer);

    const url = `/api/uploads/${safeName}`;
    const asset = await registerMediaAsset({
      filename: safeName,
      originalName: file.name,
      url,
      mimeType: file.type || "image/jpeg",
      sizeBytes: buffer.length,
      altText,
      caption,
      title,
      folder: "uploads",
      uploadedBy: auth.user.username,
    });

    await recordAuditLog({
      user: auth.user,
      action: "upload_media",
      entityType: "media",
      entityId: asset.id,
      details: { filename: asset.filename, url: asset.url },
    });

    return NextResponse.json({
      ok: true,
      url,
      filename: safeName,
      asset,
    });
  } catch (err) {
    console.error("[POST /api/upload] Failed to upload image:", err);
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 },
    );
  }
}

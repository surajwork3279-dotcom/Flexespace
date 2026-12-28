import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  ensureUploadsDir,
  listMediaAssets,
  recordAuditLog,
  registerMediaAsset,
  UPLOADS_DIR,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const ALLOWED_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
]);

export async function GET() {
  const auth = await requirePermission("media:read");
  if (auth.errorResponse) return auth.errorResponse;

  const assets = await listMediaAssets({ includeUsage: true });
  return NextResponse.json({ ok: true, assets });
}

export async function POST(request: Request) {
  const auth = await requirePermission("media:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .concat(formData.get("file") ? [formData.get("file")!] : [])
      .filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Please select at least one image file." },
        { status: 400 },
      );
    }

    const altText = String(formData.get("altText") || "");
    const caption = String(formData.get("caption") || "");
    const title = String(formData.get("title") || "");

    await ensureUploadsDir();
    const uploaded = [];

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { ok: false, error: `"${file.name}" exceeds the 10 MB limit.` },
          { status: 400 },
        );
      }
      const rawExt = path.extname(file.name).toLowerCase() || ".jpg";
      const ext = rawExt === ".jpeg" ? ".jpg" : rawExt;
      if (!ALLOWED_EXTS.has(ext)) {
        return NextResponse.json(
          { ok: false, error: `Unsupported file type for "${file.name}".` },
          { status: 400 },
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const safeName = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}${ext}`;
      await fs.writeFile(path.join(UPLOADS_DIR, safeName), buffer);

      const asset = await registerMediaAsset({
        filename: safeName,
        originalName: file.name,
        url: `/api/uploads/${safeName}`,
        mimeType: file.type || "image/jpeg",
        sizeBytes: buffer.length,
        altText,
        caption,
        title: files.length === 1 ? title : "",
        folder: "uploads",
        uploadedBy: auth.user.username,
      });
      uploaded.push(asset);
    }

    await recordAuditLog({
      user: auth.user,
      action: "upload_media_batch",
      entityType: "media",
      entityId: uploaded[0]?.id || null,
      details: { count: uploaded.length },
    });

    return NextResponse.json(
      { ok: true, assets: uploaded, asset: uploaded[0] },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/media] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to upload media assets." },
      { status: 500 },
    );
  }
}

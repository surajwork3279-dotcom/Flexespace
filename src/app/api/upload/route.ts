import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureUploadsDir, UPLOADS_DIR } from "@/lib/store";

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
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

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
        { error: "Unsupported image type. Use JPG, PNG, WebP, GIF, or AVIF." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    await ensureUploadsDir();
    await fs.writeFile(path.join(UPLOADS_DIR, safeName), buffer);

    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${safeName}`,
      filename: safeName,
    });
  } catch (err) {
    console.error("[POST /api/upload] Failed to upload image:", err);
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 },
    );
  }
}

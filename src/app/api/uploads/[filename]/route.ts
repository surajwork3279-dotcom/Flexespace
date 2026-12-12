import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { BUNDLED_UPLOADS_DIR, UPLOADS_DIR } from "@/lib/store";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const safeBase = path.basename(filename);
  if (!safeBase || safeBase !== filename || safeBase.includes("..")) {
    return new NextResponse("Invalid filename", { status: 400 });
  }

  for (const dir of [UPLOADS_DIR, BUNDLED_UPLOADS_DIR]) {
    try {
      const data = await fs.readFile(path.join(dir, safeBase));
      const ext = path.extname(safeBase).toLowerCase();
      const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

      return new NextResponse(data, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // Check fallback directory
    }
  }

  return new NextResponse("Not found", { status: 404 });
}

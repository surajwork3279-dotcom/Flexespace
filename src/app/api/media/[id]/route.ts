import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/auth";
import {
  deleteMediaAssetById,
  getMediaById,
  recordAuditLog,
  updateMediaAssetById,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("media:read");
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const asset = await getMediaById(id);
  if (!asset) {
    return NextResponse.json(
      { ok: false, error: "Media asset not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, asset });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("media:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  try {
    const body = (await request.json()) as {
      filename?: string;
      title?: string;
      altText?: string;
      caption?: string;
      isFeatured?: boolean;
    };

    const updated = await updateMediaAssetById(id, body, auth.user.username);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Media asset not found." },
        { status: 404 },
      );
    }

    await recordAuditLog({
      user: auth.user,
      action: "update_media",
      entityType: "media",
      entityId: id,
      details: { filename: updated.filename, altText: updated.altText },
    });

    revalidatePath("/");
    revalidatePath("/blogs");
    return NextResponse.json({ ok: true, asset: updated });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to update media metadata.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("media:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const force = searchParams.get("force") === "true";

  if (force && !hasPermission(auth.user, "media:force_delete")) {
    return NextResponse.json(
      {
        ok: false,
        error: "Forbidden: only Admins can force-delete an in-use image.",
      },
      { status: 403 },
    );
  }

  const res = await deleteMediaAssetById(id, { force });
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error, usageCount: res.usageCount },
      { status: res.usageCount ? 409 : 404 },
    );
  }

  await recordAuditLog({
    user: auth.user,
    action: "delete_media",
    entityType: "media",
    entityId: id,
    details: { force },
  });

  return NextResponse.json({ ok: true, id });
}

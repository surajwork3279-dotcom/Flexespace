import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasPermission, requireAuth } from "@/lib/auth";
import {
  getRevisionById,
  recordAuditLog,
  restoreRevisionById,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const user = auth.user;
  const { id } = await context.params;
  const rev = await getRevisionById(id);
  if (!rev) {
    return NextResponse.json(
      { ok: false, error: "Revision not found." },
      { status: 404 },
    );
  }

  // Enforce role-appropriate revision restore permissions
  const canRestoreAll = hasPermission(user, "revisions:restore_all");
  const canRestoreContent = hasPermission(user, "revisions:restore_content");
  const canRestoreSeo = hasPermission(user, "revisions:restore_seo");

  const allowed =
    canRestoreAll ||
    (canRestoreContent &&
      (rev.entityType === "page" ||
        rev.entityType === "blog" ||
        rev.entityType === "property")) ||
    (canRestoreSeo &&
      (rev.entityType === "page" ||
        rev.entityType === "blog" ||
        (rev.entityType === "settings" &&
          (rev.entityId === "robots_txt" || rev.entityId === "tracking"))));

  if (!allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Forbidden: role "${user.role}" cannot restore revisions of type "${rev.entityType}".`,
      },
      { status: 403 },
    );
  }

  const res = await restoreRevisionById(id, user);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error || "Unable to restore revision." },
      { status: 400 },
    );
  }

  await recordAuditLog({
    user,
    action: "restore_revision",
    entityType: rev.entityType,
    entityId: rev.entityId,
    details: { revisionId: rev.id, versionNumber: rev.versionNumber },
  });

  revalidatePath("/", "layout");
  revalidatePath("/blogs");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");

  return NextResponse.json({
    ok: true,
    restored: res.restored,
    versionNumber: rev.versionNumber,
  });
}

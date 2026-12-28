import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  createRevision,
  duplicatePageById,
  recordAuditLog,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("pages:write_content");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const copy = await duplicatePageById(id, auth.user.username);
  if (!copy) {
    return NextResponse.json(
      { ok: false, error: "Source page not found." },
      { status: 404 },
    );
  }

  await createRevision({
    entityType: "page",
    entityId: copy.id,
    snapshot: copy,
    changeSummary: `Duplicated from page ${id}`,
    actor: auth.user,
  });
  await recordAuditLog({
    user: auth.user,
    action: "duplicate_page",
    entityType: "page",
    entityId: copy.id,
    details: { sourcePageId: id, slug: copy.slug },
  });

  revalidatePath(copy.slug);
  return NextResponse.json({ ok: true, page: copy }, { status: 201 });
}

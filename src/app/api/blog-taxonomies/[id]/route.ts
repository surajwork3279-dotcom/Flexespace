import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { deleteBlogTaxonomy, recordAuditLog } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("blogs:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const ok = await deleteBlogTaxonomy(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Taxonomy item not found." },
      { status: 404 },
    );
  }
  await recordAuditLog({
    user: auth.user,
    action: "delete_blog_taxonomy",
    entityType: "blog_taxonomy",
    entityId: id,
  });
  return NextResponse.json({ ok: true, id });
}

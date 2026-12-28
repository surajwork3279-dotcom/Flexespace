import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { deleteBackupById, getBackupById, recordAuditLog } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("backups:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const backup = await getBackupById(id);
  if (!backup || !backup.payload) {
    return NextResponse.json(
      { ok: false, error: "Backup not found." },
      { status: 404 },
    );
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get("download") === "1") {
    const filename = `flexespaces-backup-${backup.createdAt.slice(0, 10)}-${backup.id}.json`;
    return new NextResponse(JSON.stringify(backup.payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  }

  return NextResponse.json({ ok: true, backup });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("backups:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const ok = await deleteBackupById(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Backup not found." },
      { status: 404 },
    );
  }

  await recordAuditLog({
    user: auth.user,
    action: "delete_backup",
    entityType: "backup",
    entityId: id,
  });

  return NextResponse.json({ ok: true, id });
}

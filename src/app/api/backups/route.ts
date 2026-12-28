import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createBackup, listBackups, recordAuditLog } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requirePermission("backups:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const backups = await listBackups();
  return NextResponse.json({ ok: true, backups });
}

export async function POST(request: Request) {
  const auth = await requirePermission("backups:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      label?: string;
    };
    const record = await createBackup({
      label:
        body.label?.trim() ||
        `Manual CMS Backup (${new Date().toISOString().slice(0, 16).replace("T", " ")})`,
      backupType: "manual",
      createdBy: auth.user.username,
    });

    await recordAuditLog({
      user: auth.user,
      action: "create_backup",
      entityType: "backup",
      entityId: record.id,
      details: { label: record.label, sizeBytes: record.sizeBytes },
    });

    const { payload: _omit, ...meta } = record;
    return NextResponse.json({ ok: true, backup: meta }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/backups] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to create backup." },
      { status: 500 },
    );
  }
}

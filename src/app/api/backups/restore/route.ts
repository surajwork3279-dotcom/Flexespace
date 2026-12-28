import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  getBackupById,
  recordAuditLog,
  restoreBackupPayload,
  validateBackupPayload,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requirePermission("backups:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json()) as {
      backupId?: string;
      payload?: unknown;
      confirmText?: string;
    };

    if (body.confirmText !== "RESTORE") {
      return NextResponse.json(
        {
          ok: false,
          error: 'Confirmation required: pass confirmText: "RESTORE".',
        },
        { status: 400 },
      );
    }

    let rawPayload: unknown = body.payload;
    if (!rawPayload && body.backupId) {
      const saved = await getBackupById(body.backupId);
      if (!saved || !saved.payload) {
        return NextResponse.json(
          { ok: false, error: "Backup record not found." },
          { status: 404 },
        );
      }
      rawPayload = saved.payload;
    }

    const validation = validateBackupPayload(rawPayload);
    if (!validation.valid || !validation.payload) {
      return NextResponse.json(
        { ok: false, error: validation.error || "Invalid backup file." },
        { status: 400 },
      );
    }

    const result = await restoreBackupPayload(
      validation.payload,
      auth.user.username,
    );

    await recordAuditLog({
      user: auth.user,
      action: "restore_full_backup",
      entityType: "backup",
      entityId: body.backupId || "uploaded_json",
      details: { safetyBackupId: result.safetyBackupId },
    });

    revalidatePath("/", "layout");
    revalidatePath("/blogs");
    revalidatePath("/coworking");
    revalidatePath("/coliving");
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");

    return NextResponse.json({
      ok: true,
      safetyBackupId: result.safetyBackupId,
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to restore backup.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

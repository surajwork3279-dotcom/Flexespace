import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { deleteUserById, recordAuditLog, updateUserById } from "@/lib/store";
import type { UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_ROLES = new Set<UserRole>(["admin", "seo_manager", "editor"]);

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("users:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  try {
    const body = (await request.json()) as {
      email?: string;
      fullName?: string;
      role?: UserRole;
      isActive?: boolean;
      password?: string;
    };

    if (body.role && !VALID_ROLES.has(body.role)) {
      return NextResponse.json(
        { ok: false, error: "Invalid role specified." },
        { status: 400 },
      );
    }
    if (body.password && body.password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 6 characters." },
        { status: 400 },
      );
    }

    const res = await updateUserById(id, body);
    if (!res.user) {
      return NextResponse.json(
        { ok: false, error: res.error || "Unable to update user." },
        { status: 400 },
      );
    }

    await recordAuditLog({
      user: auth.user,
      action: "update_user",
      entityType: "user",
      entityId: id,
      details: { role: res.user.role, isActive: res.user.isActive },
    });

    return NextResponse.json({ ok: true, user: res.user });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update user.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("users:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const res = await deleteUserById(id);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error || "Unable to delete user." },
      { status: 400 },
    );
  }

  await recordAuditLog({
    user: auth.user,
    action: "delete_user",
    entityType: "user",
    entityId: id,
  });

  return NextResponse.json({ ok: true, id });
}

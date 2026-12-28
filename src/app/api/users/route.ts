import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createUser, listUsers, recordAuditLog } from "@/lib/store";
import type { UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_ROLES = new Set<UserRole>(["admin", "seo_manager", "editor"]);

export async function GET() {
  const auth = await requirePermission("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const users = await listUsers();
  return NextResponse.json({ ok: true, users });
}

export async function POST(request: Request) {
  const auth = await requirePermission("users:manage");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json()) as {
      username?: string;
      email?: string;
      fullName?: string;
      password?: string;
      role?: UserRole;
      isActive?: boolean;
    };

    const username = (body.username || "").trim();
    const email = (body.email || "").trim();
    const fullName = (body.fullName || "").trim();
    const password = body.password || "";
    const role = body.role as UserRole;

    if (!username || username.length < 3) {
      return NextResponse.json(
        { ok: false, error: "Username must be at least 3 characters." },
        { status: 400 },
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 },
      );
    }
    if (!fullName) {
      return NextResponse.json(
        { ok: false, error: "Full name is required." },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }
    if (!VALID_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: "Role must be admin, seo_manager, or editor." },
        { status: 400 },
      );
    }

    const user = await createUser({
      username,
      email,
      fullName,
      password,
      role,
      isActive: body.isActive ?? true,
    });

    await recordAuditLog({
      user: auth.user,
      action: "create_user",
      entityType: "user",
      entityId: user.id,
      details: { username: user.username, role: user.role },
    });

    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to create user account.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

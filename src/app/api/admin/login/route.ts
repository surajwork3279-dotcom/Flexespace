import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, loginAndCreateSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const result = await loginAndCreateSession(body.username, body.password);
    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Invalid username or password." },
        { status: 401 },
      );
    }

    await recordAuditLog({
      user: result.user,
      action: "login",
      entityType: "session",
      entityId: result.user.id,
      details: { role: result.user.role },
    });

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      user: result.user,
    });
    response.cookies.set(ADMIN_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("[POST /api/admin/login] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }
}

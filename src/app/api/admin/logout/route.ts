import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getCurrentUser,
  logoutCurrentSession,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  await logoutCurrentSession();
  if (user) {
    await recordAuditLog({
      user,
      action: "logout",
      entityType: "session",
      entityId: user.id,
    });
  }

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");
  const response = NextResponse.json({
    ok: true,
    authenticated: false,
    user: null,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return response;
}

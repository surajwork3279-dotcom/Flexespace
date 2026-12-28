import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAuditLogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requirePermission("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") || 100);
  const logs = await listAuditLogs(Number.isNaN(limit) ? 100 : limit);
  return NextResponse.json({ ok: true, logs });
}

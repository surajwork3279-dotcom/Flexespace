import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { deleteNotFoundLog, listNotFoundLogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requirePermission("technical_seo:read");
  if (auth.errorResponse) return auth.errorResponse;

  const logs = await listNotFoundLogs();
  return NextResponse.json({ ok: true, logs });
}

export async function DELETE() {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse) return auth.errorResponse;

  const logs = await listNotFoundLogs();
  let removed = 0;
  for (const log of logs) {
    if (log.status === "ignored") {
      if (await deleteNotFoundLog(log.id)) removed++;
    }
  }
  return NextResponse.json({ ok: true, removed });
}

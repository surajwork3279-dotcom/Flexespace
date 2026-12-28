import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { detectRedirectLoop } from "@/lib/seo/redirect-analyzer";
import {
  createRedirect,
  deleteNotFoundLog,
  listNotFoundLogs,
  listRedirects,
  recordAuditLog,
  updateNotFoundLog,
} from "@/lib/store";
import type { NotFoundStatus, RedirectStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const body = (await request.json()) as { status?: NotFoundStatus };
  if (!body.status || !["open", "redirected", "ignored"].includes(body.status)) {
    return NextResponse.json(
      { ok: false, error: "Invalid status value." },
      { status: 400 },
    );
  }

  const updated = await updateNotFoundLog(id, { status: body.status });
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "404 log entry not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, log: updated });
}

// 1-Click Create Redirect from a 404 Log Entry
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const logs = await listNotFoundLogs();
  const entry = logs.find((l) => l.id === id);
  if (!entry) {
    return NextResponse.json(
      { ok: false, error: "404 log entry not found." },
      { status: 404 },
    );
  }

  try {
    const body = (await request.json()) as {
      targetUrl?: string;
      statusCode?: RedirectStatusCode;
      notes?: string;
    };
    const targetUrl = (body.targetUrl || "").trim();
    if (!targetUrl) {
      return NextResponse.json(
        { ok: false, error: "Target URL is required." },
        { status: 400 },
      );
    }

    const existingRedirects = await listRedirects();
    const loop = detectRedirectLoop(existingRedirects, {
      sourcePath: entry.path,
      targetUrl,
      isActive: true,
    });
    if (loop) {
      return NextResponse.json(
        {
          ok: false,
          error: `Redirect loop detected (${loop.cycle.join(" → ")}).`,
        },
        { status: 400 },
      );
    }

    const redirect = await createRedirect({
      sourcePath: entry.path,
      targetUrl,
      statusCode: body.statusCode === 302 ? 302 : 301,
      isActive: true,
      notes: body.notes || `Resolved from 404 monitor (${entry.hitCount} hits)`,
      createdBy: auth.user.username,
    });

    const updatedLog = await updateNotFoundLog(id, {
      status: "redirected",
      redirectId: redirect.id,
    });

    await recordAuditLog({
      user: auth.user,
      action: "resolve_404_with_redirect",
      entityType: "404_log",
      entityId: id,
      details: { sourcePath: entry.path, targetUrl, redirectId: redirect.id },
    });

    return NextResponse.json(
      { ok: true, redirect, log: updatedLog },
      { status: 201 },
    );
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to create redirect from 404.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const ok = await deleteNotFoundLog(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "404 log entry not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, id });
}

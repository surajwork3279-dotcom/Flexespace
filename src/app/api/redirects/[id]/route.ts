import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { analyzeRedirects, detectRedirectLoop } from "@/lib/seo/redirect-analyzer";
import {
  deleteRedirectById,
  getRedirectById,
  listRedirects,
  recordAuditLog,
  updateRedirectById,
} from "@/lib/store";
import type { RedirectStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const existingRule = await getRedirectById(id);
  if (!existingRule) {
    return NextResponse.json(
      { ok: false, error: "Redirect not found." },
      { status: 404 },
    );
  }

  try {
    const body = (await request.json()) as {
      sourcePath?: string;
      targetUrl?: string;
      statusCode?: RedirectStatusCode;
      isActive?: boolean;
      notes?: string;
    };

    const all = await listRedirects();
    const loop = detectRedirectLoop(all, {
      id,
      sourcePath: body.sourcePath ?? existingRule.sourcePath,
      targetUrl: body.targetUrl ?? existingRule.targetUrl,
      isActive: body.isActive ?? existingRule.isActive,
    });
    if (loop) {
      return NextResponse.json(
        {
          ok: false,
          error: `Redirect loop detected (${loop.cycle.join(" → ")}). Update blocked.`,
          loop,
        },
        { status: 400 },
      );
    }

    const updated = await updateRedirectById(id, body);
    const analysis = analyzeRedirects(await listRedirects());

    await recordAuditLog({
      user: auth.user,
      action: "update_redirect",
      entityType: "redirect",
      entityId: id,
      details: {
        sourcePath: updated?.sourcePath,
        targetUrl: updated?.targetUrl,
      },
    });

    return NextResponse.json({ ok: true, redirect: updated, analysis });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to update redirect.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const deleted = await deleteRedirectById(id);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: "Redirect not found." },
      { status: 404 },
    );
  }

  await recordAuditLog({
    user: auth.user,
    action: "delete_redirect",
    entityType: "redirect",
    entityId: id,
  });

  return NextResponse.json({ ok: true, id });
}

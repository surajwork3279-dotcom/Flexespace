import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { analyzeRedirects } from "@/lib/seo/redirect-analyzer";
import { listRedirects, recordAuditLog, updateRedirectById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      redirectId?: string;
    };

    const all = await listRedirects();
    const analysis = analyzeRedirects(all);
    const targets = body.redirectId
      ? analysis.chains.filter((c) => c.redirectId === body.redirectId)
      : analysis.chains;

    const flattened: Array<{ id: string; sourcePath: string; finalTarget: string }> =
      [];

    for (const chain of targets) {
      await updateRedirectById(chain.redirectId, {
        targetUrl: chain.finalTarget,
      });
      flattened.push({
        id: chain.redirectId,
        sourcePath: chain.sourcePath,
        finalTarget: chain.finalTarget,
      });
    }

    await recordAuditLog({
      user: auth.user,
      action: "flatten_redirect_chains",
      entityType: "redirect",
      entityId: body.redirectId || "all",
      details: { count: flattened.length, flattened },
    });

    const refreshed = await listRedirects();
    return NextResponse.json({
      ok: true,
      flattenedCount: flattened.length,
      flattened,
      redirects: refreshed,
      analysis: analyzeRedirects(refreshed),
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to flatten redirect chains.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

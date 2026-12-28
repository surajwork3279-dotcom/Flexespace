import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { analyzeRedirects, detectRedirectLoop } from "@/lib/seo/redirect-analyzer";
import {
  createRedirect,
  getBlogs,
  listPages,
  listRedirects,
  recordAuditLog,
} from "@/lib/store";
import type { RedirectStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requirePermission("technical_seo:read");
  if (auth.errorResponse) return auth.errorResponse;

  const [redirects, pages, blogs] = await Promise.all([
    listRedirects(),
    listPages({ publishedOnly: true }),
    getBlogs({ publishedOnly: true }),
  ]);

  const activeRoutes = [
    ...pages.map((p) => ({ path: p.slug, title: p.title, type: "page" as const })),
    ...blogs.map((b) => ({
      path: `/blogs/${b.slug}`,
      title: b.title,
      type: "blog" as const,
    })),
  ];

  const analysis = analyzeRedirects(redirects, activeRoutes);
  return NextResponse.json({ ok: true, redirects, analysis });
}

export async function POST(request: Request) {
  const auth = await requirePermission("technical_seo:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json()) as {
      sourcePath?: string;
      targetUrl?: string;
      statusCode?: RedirectStatusCode;
      isActive?: boolean;
      notes?: string;
    };

    const sourcePath = (body.sourcePath || "").trim();
    const targetUrl = (body.targetUrl || "").trim();
    const statusCode: RedirectStatusCode = body.statusCode === 302 ? 302 : 301;

    if (!sourcePath || !targetUrl) {
      return NextResponse.json(
        { ok: false, error: "Both sourcePath and targetUrl are required." },
        { status: 400 },
      );
    }

    const existing = await listRedirects();
    const loop = detectRedirectLoop(existing, {
      sourcePath,
      targetUrl,
      isActive: body.isActive ?? true,
    });

    if (loop) {
      return NextResponse.json(
        {
          ok: false,
          error: `Redirect loop detected (${loop.cycle.join(" → ")}). Saving is blocked to prevent infinite browser redirects.`,
          loop,
        },
        { status: 400 },
      );
    }

    const created = await createRedirect({
      sourcePath,
      targetUrl,
      statusCode,
      isActive: body.isActive ?? true,
      notes: body.notes || "",
      createdBy: auth.user.username,
    });

    const updatedList = await listRedirects();
    const analysis = analyzeRedirects(updatedList);

    await recordAuditLog({
      user: auth.user,
      action: "create_redirect",
      entityType: "redirect",
      entityId: created.id,
      details: {
        sourcePath: created.sourcePath,
        targetUrl: created.targetUrl,
        statusCode: created.statusCode,
      },
    });

    return NextResponse.json(
      { ok: true, redirect: created, analysis },
      { status: 201 },
    );
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to create redirect.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

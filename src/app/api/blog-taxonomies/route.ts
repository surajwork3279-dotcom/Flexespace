import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  createBlogTaxonomy,
  listBlogTaxonomies,
  recordAuditLog,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requirePermission("blogs:read");
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const kindParam = searchParams.get("kind");
  const kind =
    kindParam === "category" || kindParam === "tag" ? kindParam : undefined;
  const items = await listBlogTaxonomies(kind);
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requirePermission("blogs:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json()) as {
      kind?: "category" | "tag";
      name?: string;
      slug?: string;
      description?: string;
    };
    if (body.kind !== "category" && body.kind !== "tag") {
      return NextResponse.json(
        { ok: false, error: 'Kind must be "category" or "tag".' },
        { status: 400 },
      );
    }
    if (!body.name?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Name is required." },
        { status: 400 },
      );
    }

    const created = await createBlogTaxonomy({
      kind: body.kind,
      name: body.name,
      slug: body.slug,
      description: body.description,
    });
    await recordAuditLog({
      user: auth.user,
      action: `create_blog_${body.kind}`,
      entityType: "blog_taxonomy",
      entityId: created.id,
      details: { name: created.name, slug: created.slug },
    });

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to create taxonomy item.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

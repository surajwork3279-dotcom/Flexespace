import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { canEditCustomCode, requirePermission } from "@/lib/auth";
import { validateHtmlSnippet } from "@/lib/seo/html-validator";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";
import {
  checkSlugAvailability,
  createPage,
  createRevision,
  getBlogs,
  listPages,
  recordAuditLog,
} from "@/lib/store";
import type { CmsPage } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requirePermission("pages:read");
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const checkSlug = searchParams.get("checkSlug");
  if (checkSlug) {
    const excludeId = searchParams.get("excludeId") || undefined;
    const res = await checkSlugAvailability(checkSlug, excludeId);
    if (res.available) {
      const blogs = await getBlogs();
      const conflictBlog = blogs.find(
        (b) => `/blogs/${b.slug}` === res.normalized || `/blog/${b.slug}` === res.normalized,
      );
      if (conflictBlog) {
        return NextResponse.json({
          ok: true,
          available: false,
          normalized: res.normalized,
          reason: `URL "${res.normalized}" conflicts with blog post "${conflictBlog.title}".`,
        });
      }
    }
    return NextResponse.json({ ok: true, ...res });
  }

  const pages = await listPages();
  return NextResponse.json({ ok: true, pages });
}

export async function POST(request: Request) {
  const auth = await requirePermission("pages:write_content");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const body = (await request.json()) as Partial<CmsPage> & {
      title?: string;
      slug?: string;
    };

    const title = (body.title || "").trim();
    const slug = (body.slug || "").trim();
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Page title is required." },
        { status: 400 },
      );
    }
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Page URL slug is required." },
        { status: 400 },
      );
    }

    // Validate schemas if provided
    if (Array.isArray(body.schemas) && body.schemas.length > 0) {
      const validation = validateSchemaEntities(body.schemas);
      if (!validation.valid) {
        const firstErr = validation.issues.find((i) => i.severity === "error");
        return NextResponse.json(
          {
            ok: false,
            error: firstErr?.message || "Invalid JSON-LD schema markup.",
            issues: validation.issues,
          },
          { status: 400 },
        );
      }
    }

    // Gate custom head/footer snippets
    const allowCustomCode = await canEditCustomCode(auth.user);
    if (!allowCustomCode && (body.customHead?.trim() || body.customFooter?.trim())) {
      return NextResponse.json(
        {
          ok: false,
          error: "Forbidden: your role cannot save Custom Head/Footer code snippets.",
        },
        { status: 403 },
      );
    }
    if (body.customHead?.trim()) {
      const headCheck = validateHtmlSnippet(body.customHead, "head");
      if (!headCheck.valid) {
        return NextResponse.json(
          { ok: false, error: headCheck.errors.join(" ") },
          { status: 400 },
        );
      }
    }
    if (body.customFooter?.trim()) {
      const footerCheck = validateHtmlSnippet(body.customFooter, "footer");
      if (!footerCheck.valid) {
        return NextResponse.json(
          { ok: false, error: footerCheck.errors.join(" ") },
          { status: 400 },
        );
      }
    }

    const created = await createPage(
      {
        ...body,
        title,
        slug,
        customHead: allowCustomCode ? body.customHead || "" : "",
        customFooter: allowCustomCode ? body.customFooter || "" : "",
      },
      auth.user.username,
    );

    await createRevision({
      entityType: "page",
      entityId: created.id,
      snapshot: created,
      changeSummary: `Created page "${created.title}" (${created.slug})`,
      actor: auth.user,
    });
    await recordAuditLog({
      user: auth.user,
      action: "create_page",
      entityType: "page",
      entityId: created.id,
      details: { slug: created.slug, status: created.status },
    });

    revalidatePath(created.slug);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, page: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create page.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

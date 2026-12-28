import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { canEditCustomCode, getCurrentUser, requirePermission } from "@/lib/auth";
import { validateHtmlSnippet } from "@/lib/seo/html-validator";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";
import {
  createBlog,
  createRevision,
  getBlogs,
  recordAuditLog,
} from "@/lib/store";
import type { BlogPost } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  const blogs = await getBlogs({ publishedOnly: !user });
  return NextResponse.json({ ok: true, blogs });
}

export async function POST(request: Request) {
  const auth = await requirePermission("blogs:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  try {
    const payload = (await request.json()) as BlogPost & { strictSlug?: boolean };

    if (!payload.title?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Blog title is required." },
        { status: 400 },
      );
    }

    if (Array.isArray(payload.schemas) && payload.schemas.length > 0) {
      const validation = validateSchemaEntities(payload.schemas);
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

    const allowCustom = await canEditCustomCode(auth.user);
    if (!allowCustom && (payload.customHead?.trim() || payload.customFooter?.trim())) {
      return NextResponse.json(
        {
          ok: false,
          error: "Forbidden: your role cannot save Custom Head/Footer code on blogs.",
        },
        { status: 403 },
      );
    }
    if (payload.customHead?.trim()) {
      const check = validateHtmlSnippet(payload.customHead, "head");
      if (!check.valid) {
        return NextResponse.json(
          { ok: false, error: check.errors.join(" ") },
          { status: 400 },
        );
      }
    }
    if (payload.customFooter?.trim()) {
      const check = validateHtmlSnippet(payload.customFooter, "footer");
      if (!check.valid) {
        return NextResponse.json(
          { ok: false, error: check.errors.join(" ") },
          { status: 400 },
        );
      }
    }

    const created = await createBlog(
      {
        ...payload,
        customHead: allowCustom ? payload.customHead || "" : "",
        customFooter: allowCustom ? payload.customFooter || "" : "",
      },
      { strictSlug: Boolean(payload.strictSlug) },
    );

    await createRevision({
      entityType: "blog",
      entityId: created.id,
      snapshot: created,
      changeSummary: `Created blog post "${created.title}" (${created.status})`,
      actor: auth.user,
    });
    await recordAuditLog({
      user: auth.user,
      action: "create_blog",
      entityType: "blog",
      entityId: created.id,
      details: { slug: created.slug, status: created.status },
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${created.slug}`);
    revalidatePath("/blogs");
    revalidatePath(`/blogs/${created.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, blog: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to create blog post.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

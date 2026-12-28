import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { canEditCustomCode, requirePermission } from "@/lib/auth";
import { validateHtmlSnippet } from "@/lib/seo/html-validator";
import { detectRedirectLoop } from "@/lib/seo/redirect-analyzer";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";
import {
  createRedirect,
  createRevision,
  deleteBlogById,
  getBlogById,
  listRedirects,
  recordAuditLog,
  updateBlogById,
} from "@/lib/store";
import type { BlogPost, RedirectStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("blogs:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  try {
    const prev = await getBlogById(id);
    if (!prev) {
      return NextResponse.json(
        { ok: false, error: "Blog post not found." },
        { status: 404 },
      );
    }

    const payload = (await request.json()) as BlogPost & {
      strictSlug?: boolean;
      changeSummary?: string;
      autoRedirect?: {
        enabled?: boolean;
        statusCode?: RedirectStatusCode;
      };
    };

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
    if (
      !allowCustom &&
      ((payload.customHead !== undefined && payload.customHead !== prev.customHead) ||
        (payload.customFooter !== undefined && payload.customFooter !== prev.customFooter))
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Forbidden: your role cannot edit Custom Head/Footer snippets.",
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

    const saved = await updateBlogById(
      id,
      {
        ...payload,
        customHead: allowCustom
          ? (payload.customHead ?? prev.customHead ?? "")
          : (prev.customHead ?? ""),
        customFooter: allowCustom
          ? (payload.customFooter ?? prev.customFooter ?? "")
          : (prev.customFooter ?? ""),
      },
      { strictSlug: Boolean(payload.strictSlug) },
    );

    if (!saved) {
      return NextResponse.json(
        { ok: false, error: "Blog post not found." },
        { status: 404 },
      );
    }

    // Optional automatic 301/302 redirect when published blog slug changes
    let createdRedirect = null;
    if (
      payload.autoRedirect?.enabled &&
      prev.status === "published" &&
      prev.slug !== saved.slug
    ) {
      const sourcePath = `/blogs/${prev.slug}`;
      const targetUrl = `/blogs/${saved.slug}`;
      const statusCode: RedirectStatusCode =
        payload.autoRedirect.statusCode === 302 ? 302 : 301;
      const existingRedirects = await listRedirects();
      if (
        !detectRedirectLoop(existingRedirects, {
          sourcePath,
          targetUrl,
          isActive: true,
        })
      ) {
        try {
          createdRedirect = await createRedirect({
            sourcePath,
            targetUrl,
            statusCode,
            isActive: true,
            notes: `Auto-created on blog slug change for "${saved.title}"`,
            createdBy: auth.user.username,
          });
        } catch {
          // Ignore duplicate redirect
        }
      }
    }

    await createRevision({
      entityType: "blog",
      entityId: saved.id,
      snapshot: saved,
      changeSummary:
        payload.changeSummary?.trim() || `Updated blog post "${saved.title}"`,
      actor: auth.user,
    });
    await recordAuditLog({
      user: auth.user,
      action: "update_blog",
      entityType: "blog",
      entityId: saved.id,
      details: { slug: saved.slug, status: saved.status },
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/blogs");
    revalidatePath(`/blog/${prev.slug}`);
    revalidatePath(`/blogs/${prev.slug}`);
    revalidatePath(`/blog/${saved.slug}`);
    revalidatePath(`/blogs/${saved.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, blog: saved, createdRedirect });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to update blog post.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("blogs:delete");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  try {
    const prev = await getBlogById(id);
    const deleted = await deleteBlogById(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Blog post not found." },
        { status: 404 },
      );
    }

    await recordAuditLog({
      user: auth.user,
      action: "delete_blog",
      entityType: "blog",
      entityId: id,
      details: { slug: prev?.slug, title: prev?.title },
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/blogs");
    if (prev?.slug) {
      revalidatePath(`/blog/${prev.slug}`);
      revalidatePath(`/blogs/${prev.slug}`);
    }
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error(`[DELETE /api/blogs/${id}] Failed to delete blog:`, err);
    return NextResponse.json(
      { ok: false, error: "Failed to delete blog post." },
      { status: 500 },
    );
  }
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  canEditCustomCode,
  hasPermission,
  requireAuth,
  requirePermission,
} from "@/lib/auth";
import { validateHtmlSnippet } from "@/lib/seo/html-validator";
import { detectRedirectLoop } from "@/lib/seo/redirect-analyzer";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";
import {
  createRedirect,
  createRevision,
  deletePageById,
  getPageById,
  listRedirects,
  normalizePageSlug,
  recordAuditLog,
  updatePageById,
} from "@/lib/store";
import type { CmsPage, RedirectStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("pages:read");
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const page = await getPageById(id);
  if (!page) {
    return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, page });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const user = auth.user;
  const { id } = await context.params;
  const existing = await getPageById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
  }

  const canWriteContent = hasPermission(user, "pages:write_content");
  const canWriteSeo = hasPermission(user, "seo:write");
  const canWriteSchema = hasPermission(user, "schema:write");
  const canWriteCustom = await canEditCustomCode(user);

  if (!canWriteContent && !canWriteSeo && !canWriteSchema) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: insufficient permissions to update page." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as Partial<CmsPage> & {
      changeSummary?: string;
      autoRedirect?: {
        enabled?: boolean;
        statusCode?: RedirectStatusCode;
        targetUrl?: string;
      };
    };

    // Enforce strict RBAC on restricted fields
    if (
      (body.customHead !== undefined && body.customHead !== existing.customHead) ||
      (body.customFooter !== undefined && body.customFooter !== existing.customFooter)
    ) {
      if (!canWriteCustom) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Forbidden: your role does not have permission to edit Custom Head/Footer code.",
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
    }

    if (
      body.schemas !== undefined &&
      JSON.stringify(body.schemas) !== JSON.stringify(existing.schemas)
    ) {
      if (!canWriteSchema) {
        return NextResponse.json(
          {
            ok: false,
            error: "Forbidden: your role cannot edit JSON-LD Schema markup.",
          },
          { status: 403 },
        );
      }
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

    // Build role-scoped patch
    const patch: Partial<CmsPage> = {};

    if (canWriteContent) {
      if (body.title !== undefined) patch.title = body.title.trim() || existing.title;
      if (body.parentId !== undefined) patch.parentId = body.parentId;
      if (body.status !== undefined) patch.status = body.status;
      if (body.sortOrder !== undefined) patch.sortOrder = body.sortOrder;
      if (body.content !== undefined) patch.content = body.content;
    }

    if (canWriteSeo || canWriteContent) {
      if (body.slug !== undefined) {
        patch.slug = normalizePageSlug(body.slug);
      }
      if (body.seo !== undefined) {
        if (canWriteSeo) {
          patch.seo = body.seo;
        } else {
          // Editors can edit basic metaTitle/metaDescription/OG title/desc/ALT, preserving robots/canonical controls
          patch.seo = {
            ...existing.seo,
            metaTitle: body.seo.metaTitle ?? existing.seo.metaTitle,
            metaDescription:
              body.seo.metaDescription ?? existing.seo.metaDescription,
            ogTitle: body.seo.ogTitle ?? existing.seo.ogTitle,
            ogDescription: body.seo.ogDescription ?? existing.seo.ogDescription,
            ogImage: body.seo.ogImage ?? existing.seo.ogImage,
            ogImageAlt: body.seo.ogImageAlt ?? existing.seo.ogImageAlt,
          };
        }
      }
    }

    if (canWriteSeo) {
      if (body.sitemapInclude !== undefined)
        patch.sitemapInclude = body.sitemapInclude;
      if (body.sitemapPriority !== undefined)
        patch.sitemapPriority = body.sitemapPriority;
      if (body.sitemapChangefreq !== undefined)
        patch.sitemapChangefreq = body.sitemapChangefreq;
    }

    if (canWriteSchema && body.schemas !== undefined) {
      patch.schemas = body.schemas;
    }

    if (canWriteCustom) {
      if (body.customHead !== undefined) patch.customHead = body.customHead;
      if (body.customFooter !== undefined) patch.customFooter = body.customFooter;
    }

    const updated = await updatePageById(id, patch, user.username);
    if (!updated) {
      return NextResponse.json({ ok: false, error: "Page not found." }, { status: 404 });
    }

    // Handle automatic 301/302 redirect on published slug change or unpublish
    let createdRedirect = null;
    const slugChanged = updated.slug !== existing.slug;
    const wasPublished = existing.status === "published";
    const unpublishedNow =
      wasPublished && updated.status === "unpublished" && body.autoRedirect?.targetUrl;

    if (body.autoRedirect?.enabled && (slugChanged || unpublishedNow)) {
      const sourcePath = existing.slug;
      const targetUrl = slugChanged
        ? updated.slug
        : body.autoRedirect.targetUrl || "/";
      const statusCode: RedirectStatusCode =
        body.autoRedirect.statusCode === 302 ? 302 : 301;

      const existingRedirects = await listRedirects();
      const loop = detectRedirectLoop(existingRedirects, {
        sourcePath,
        targetUrl,
        isActive: true,
      });
      if (!loop) {
        try {
          createdRedirect = await createRedirect({
            sourcePath,
            targetUrl,
            statusCode,
            isActive: true,
            notes: slugChanged
              ? `Auto-created on slug change for "${updated.title}"`
              : `Auto-created when unpublishing "${updated.title}"`,
            createdBy: user.username,
          });
        } catch {
          // Redirect may already exist
        }
      }
    }

    await createRevision({
      entityType: "page",
      entityId: updated.id,
      snapshot: updated,
      changeSummary:
        body.changeSummary?.trim() ||
        (slugChanged
          ? `Updated page "${updated.title}" (URL changed ${existing.slug} → ${updated.slug})`
          : `Updated page "${updated.title}"`),
      actor: user,
    });

    await recordAuditLog({
      user,
      action: "update_page",
      entityType: "page",
      entityId: updated.id,
      details: {
        slug: updated.slug,
        previousSlug: slugChanged ? existing.slug : undefined,
        status: updated.status,
        autoRedirectId: createdRedirect?.id,
      },
    });

    revalidatePath(existing.slug);
    revalidatePath(updated.slug);
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");

    return NextResponse.json({
      ok: true,
      page: updated,
      createdRedirect,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update page.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("pages:delete");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const redirectTo = searchParams.get("redirectTo") || "";
  const redirectCode: RedirectStatusCode =
    searchParams.get("redirectCode") === "302" ? 302 : 301;

  const existing = await getPageById(id);
  const res = await deletePageById(id);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error || "Unable to delete page." },
      { status: 400 },
    );
  }

  let createdRedirect = null;
  if (existing && redirectTo.trim()) {
    const existingRedirects = await listRedirects();
    const loop = detectRedirectLoop(existingRedirects, {
      sourcePath: existing.slug,
      targetUrl: redirectTo.trim(),
      isActive: true,
    });
    if (!loop) {
      try {
        createdRedirect = await createRedirect({
          sourcePath: existing.slug,
          targetUrl: redirectTo.trim(),
          statusCode: redirectCode,
          isActive: true,
          notes: `Auto-created after deleting page "${existing.title}"`,
          createdBy: auth.user.username,
        });
      } catch {
        // Ignore duplicate redirect
      }
    }
  }

  await recordAuditLog({
    user: auth.user,
    action: "delete_page",
    entityType: "page",
    entityId: id,
    details: { slug: existing?.slug, redirectTo: redirectTo || undefined },
  });

  if (existing) revalidatePath(existing.slug);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, id, createdRedirect });
}

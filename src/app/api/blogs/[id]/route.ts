import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteBlogById, getBlogs, updateBlogById } from "@/lib/store";
import type { BlogPost } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const existingList = await getBlogs();
    const prev = existingList.find((b) => b.id === id);

    const payload = (await request.json()) as BlogPost;
    const saved = await updateBlogById(id, payload);
    if (!saved) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 },
      );
    }

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/blogs");
    if (prev?.slug) {
      revalidatePath(`/blog/${prev.slug}`);
      revalidatePath(`/blogs/${prev.slug}`);
    }
    revalidatePath(`/blog/${saved.slug}`);
    revalidatePath(`/blogs/${saved.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, blog: saved });
  } catch (err) {
    console.error(`[PUT /api/blogs/${id}] Failed to update blog:`, err);
    return NextResponse.json(
      { error: "Failed to update blog post." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const existingList = await getBlogs();
    const prev = existingList.find((b) => b.id === id);

    const deleted = await deleteBlogById(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 },
      );
    }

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
      { error: "Failed to delete blog post." },
      { status: 500 },
    );
  }
}

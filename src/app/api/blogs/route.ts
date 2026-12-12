import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createBlog, getBlogs } from "@/lib/store";
import type { BlogPost } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const blogs = await getBlogs({ publishedOnly: !authenticated });
  return NextResponse.json({ blogs });
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as BlogPost;
    const created = await createBlog(payload);

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${created.slug}`);

    return NextResponse.json({ ok: true, blog: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create blog post." },
      { status: 400 },
    );
  }
}

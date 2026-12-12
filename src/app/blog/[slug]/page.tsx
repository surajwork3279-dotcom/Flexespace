import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/BlogPostView";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TopUtilityBar } from "@/components/TopUtilityBar";
import { getBlogBySlug, getBlogs } from "@/lib/store";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug, { publishedOnly: true });
  if (!post) {
    return {
      title: "Article Not Found — Flexespaces Journal",
    };
  }
  return {
    title: `${post.title} — Flexespaces Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug, { publishedOnly: true });

  if (!post) {
    notFound();
  }

  const allPublished = await getBlogs({ publishedOnly: true });
  const relatedPosts = allPublished
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="blog" />
      <BlogPostView post={post} relatedPosts={relatedPosts} />
      <Footer activePage="blog" />
    </div>
  );
}

import fs from "fs/promises";
import path from "path";
import { INITIAL_BLOGS, INITIAL_PROPERTIES } from "./seed-data";
import type { BlogPost, PropertyData } from "./types";

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
const IS_READONLY_FS = Boolean(process.env.VERCEL);
const WRITABLE_DATA_DIR = IS_READONLY_FS
  ? path.join("/tmp", "flexespaces-data")
  : BUNDLED_DATA_DIR;

const BUNDLED_PROPERTIES_FILE = path.join(BUNDLED_DATA_DIR, "properties.json");
const WRITABLE_PROPERTIES_FILE = path.join(
  WRITABLE_DATA_DIR,
  "properties.json",
);

const BUNDLED_BLOGS_FILE = path.join(BUNDLED_DATA_DIR, "blogs.json");
const WRITABLE_BLOGS_FILE = path.join(WRITABLE_DATA_DIR, "blogs.json");

export const BUNDLED_UPLOADS_DIR = path.join(BUNDLED_DATA_DIR, "uploads");
export const UPLOADS_DIR = path.join(WRITABLE_DATA_DIR, "uploads");

async function ensureWritableDir() {
  await fs.mkdir(WRITABLE_DATA_DIR, { recursive: true });
}

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function readJsonWithFallback<T>(
  writablePath: string,
  bundledPath: string,
): Promise<T | null> {
  for (const filePath of [writablePath, bundledPath]) {
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      return JSON.parse(raw) as T;
    } catch {
      // Try next fallback
    }
  }
  return null;
}

export async function getProperties(): Promise<PropertyData[]> {
  const parsed = await readJsonWithFallback<PropertyData[]>(
    WRITABLE_PROPERTIES_FILE,
    BUNDLED_PROPERTIES_FILE,
  );
  if (Array.isArray(parsed) && parsed.length === 3) {
    return parsed;
  }

  if (!IS_READONLY_FS) {
    try {
      await ensureWritableDir();
      await fs.writeFile(
        WRITABLE_PROPERTIES_FILE,
        JSON.stringify(INITIAL_PROPERTIES, null, 2),
        "utf-8",
      );
    } catch {
      // Ignore write failures on read-only environments
    }
  }
  return INITIAL_PROPERTIES;
}

export async function getPropertyById(
  id: PropertyData["id"],
): Promise<PropertyData | undefined> {
  const properties = await getProperties();
  return properties.find((p) => p.id === id);
}

export async function updateProperty(
  id: PropertyData["id"],
  updated: PropertyData,
): Promise<PropertyData | null> {
  const properties = await getProperties();
  const idx = properties.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  // Strictly preserve immutable identity fields for the 3 fixed spaces
  const existing = properties[idx];
  const merged: PropertyData = {
    ...updated,
    id: existing.id,
    slug: existing.slug,
    publicRoute: existing.publicRoute,
    type: existing.type,
    headerVariant: existing.headerVariant,
  };

  properties[idx] = merged;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_PROPERTIES_FILE,
    JSON.stringify(properties, null, 2),
    "utf-8",
  );
  return merged;
}

export async function getBlogs(options?: {
  publishedOnly?: boolean;
}): Promise<BlogPost[]> {
  const parsed = await readJsonWithFallback<BlogPost[]>(
    WRITABLE_BLOGS_FILE,
    BUNDLED_BLOGS_FILE,
  );
  let blogs: BlogPost[] = Array.isArray(parsed) ? parsed : INITIAL_BLOGS;

  if (!Array.isArray(parsed) && !IS_READONLY_FS) {
    try {
      await ensureWritableDir();
      await fs.writeFile(
        WRITABLE_BLOGS_FILE,
        JSON.stringify(INITIAL_BLOGS, null, 2),
        "utf-8",
      );
    } catch {
      // Ignore write failures on read-only environments
    }
  }

  if (options?.publishedOnly) {
    return blogs.filter((b) => b.status === "published");
  }
  return blogs;
}

export async function getBlogBySlug(
  slug: string,
  options?: { publishedOnly?: boolean },
): Promise<BlogPost | undefined> {
  const blogs = await getBlogs(options);
  return blogs.find((b) => b.slug === slug);
}

export async function createBlog(post: BlogPost): Promise<BlogPost> {
  const blogs = await getBlogs();
  let finalSlug = post.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!finalSlug) {
    finalSlug = `post-${Date.now()}`;
  }
  let candidate = finalSlug;
  let suffix = 2;
  while (blogs.some((b) => b.slug === candidate)) {
    candidate = `${finalSlug}-${suffix++}`;
  }

  const created: BlogPost = {
    ...post,
    id: post.id || `blog-${Date.now()}`,
    slug: candidate,
  };

  const next = [created, ...blogs];
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(next, null, 2),
    "utf-8",
  );
  return created;
}

export async function updateBlogById(
  id: string,
  updated: BlogPost,
): Promise<BlogPost | null> {
  const blogs = await getBlogs();
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const cleanSlug = updated.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  let finalSlug = cleanSlug || blogs[idx].slug;
  let suffix = 2;
  while (blogs.some((b, i) => i !== idx && b.slug === finalSlug)) {
    finalSlug = `${cleanSlug}-${suffix++}`;
  }

  const nextPost: BlogPost = {
    ...updated,
    id: blogs[idx].id,
    slug: finalSlug,
  };

  blogs[idx] = nextPost;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(blogs, null, 2),
    "utf-8",
  );
  return nextPost;
}

export async function deleteBlogById(id: string): Promise<boolean> {
  const blogs = await getBlogs();
  const next = blogs.filter((b) => b.id !== id);
  if (next.length === blogs.length) return false;
  await ensureWritableDir();
  await fs.writeFile(
    WRITABLE_BLOGS_FILE,
    JSON.stringify(next, null, 2),
    "utf-8",
  );
  return true;
}

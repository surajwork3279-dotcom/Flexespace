"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost, PropertyData } from "@/lib/types";
import { BlogPostView, slugifyTitle } from "./BlogPostView";
import { PropertyDetailView } from "./PropertyDetailView";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialProperties: PropertyData[];
  initialBlogs: BlogPost[];
}

type AdminSection = "properties" | "blogs";

interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  liveHref?: string;
  tone?: "success" | "error";
}

function createEmptyBlog(): BlogPost {
  const today = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  return {
    id: "",
    slug: "",
    title: "",
    category: "WORKSPACE INSIGHTS",
    tags: ["Gurugram"],
    status: "published",
    date: today,
    readTime: "3 MIN READ",
    author: "Flexespaces Editorial",
    authorRole: "Workplace Advisory Team",
    excerpt: "",
    image: "",
    imageAlt: "",
    blocks: [
      {
        id: `blk-init-1-${Date.now()}`,
        type: "heading",
        level: 2,
        text: "Introduction",
      },
      {
        id: `blk-init-2-${Date.now()}`,
        type: "paragraph",
        text: "Start writing your article content here. Use **bold** or *italic* formatting and add headings, lists, quotes, or inline images below.",
      },
    ],
  };
}

export function AdminDashboard({
  initialAuthenticated,
  initialProperties,
  initialBlogs,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>("properties");

  // Properties state (strictly the 3 existing properties — update only)
  const [properties, setProperties] = useState<PropertyData[]>(initialProperties);
  const [selectedPropertyId, setSelectedPropertyId] = useState<
    PropertyData["id"]
  >(initialProperties[0]?.id || "sector-44");
  const [propertyDraft, setPropertyDraft] = useState<PropertyData | null>(
    initialProperties[0] ? structuredClone(initialProperties[0]) : null,
  );
  const [propertyPreviewMode, setPropertyPreviewMode] = useState(false);
  const [savingProperty, setSavingProperty] = useState(false);

  // Blogs state (full CRUD)
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [blogFilter, setBlogFilter] = useState<"all" | "published" | "draft">(
    "all",
  );
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [isCreatingBlog, setIsCreatingBlog] = useState(false);
  const [blogSlugTouched, setBlogSlugTouched] = useState(false);
  const [blogPreviewMode, setBlogPreviewMode] = useState(false);
  const [savingBlog, setSavingBlog] = useState(false);
  const [deleteTargetBlog, setDeleteTargetBlog] = useState<BlogPost | null>(
    null,
  );
  const [deletingBlog, setDeletingBlog] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  function showToast(msg: Omit<ToastMessage, "id">) {
    const id = Date.now();
    setToast({ id, ...msg });
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  async function refreshAllData() {
    const [propRes, blogRes] = await Promise.all([
      fetch("/api/properties", { cache: "no-store" }),
      fetch("/api/blogs", { cache: "no-store" }),
    ]);
    if (propRes.ok) {
      const data = (await propRes.json()) as { properties: PropertyData[] };
      setProperties(data.properties);
      const current =
        data.properties.find((p) => p.id === selectedPropertyId) ||
        data.properties[0];
      if (current) {
        setSelectedPropertyId(current.id);
        setPropertyDraft(structuredClone(current));
      }
    }
    if (blogRes.ok) {
      const data = (await blogRes.json()) as { blogs: BlogPost[] };
      setBlogs(data.blogs);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Invalid username or password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await refreshAllData();
    } catch {
      setLoginError("Unable to sign in. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setEditingBlog(null);
    setIsCreatingBlog(false);
  }

  // Property dirty check
  const savedProperty = properties.find((p) => p.id === selectedPropertyId);
  const isPropertyDirty =
    Boolean(propertyDraft && savedProperty) &&
    JSON.stringify(propertyDraft) !== JSON.stringify(savedProperty);

  function selectProperty(id: PropertyData["id"]) {
    const target = properties.find((p) => p.id === id);
    if (!target) return;
    setSelectedPropertyId(id);
    setPropertyDraft(structuredClone(target));
    setPropertyPreviewMode(false);
  }

  function discardPropertyChanges() {
    if (!savedProperty) return;
    setPropertyDraft(structuredClone(savedProperty));
    showToast({
      title: "Changes discarded",
      detail: `Reverted ${savedProperty.name} to last published version.`,
    });
  }

  async function savePropertyChanges() {
    if (!propertyDraft) return;
    setSavingProperty(true);
    try {
      const res = await fetch(`/api/properties/${propertyDraft.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(propertyDraft),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        property?: PropertyData;
        error?: string;
      };
      if (!res.ok || !data.property) {
        throw new Error(data.error || "Failed to save property.");
      }
      setProperties((prev) =>
        prev.map((p) => (p.id === data.property!.id ? data.property! : p)),
      );
      setPropertyDraft(structuredClone(data.property));
      showToast({
        title: "Property published live",
        detail: `${data.property.name} is updated immediately on the public site.`,
        liveHref: data.property.publicRoute,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Save failed",
        detail: err instanceof Error ? err.message : "Could not save property.",
        tone: "error",
      });
    } finally {
      setSavingProperty(false);
    }
  }

  // Blog dirty check
  const savedBlog = editingBlog?.id
    ? blogs.find((b) => b.id === editingBlog.id)
    : null;
  const isBlogDirty =
    Boolean(editingBlog) &&
    (isCreatingBlog ||
      JSON.stringify(editingBlog) !== JSON.stringify(savedBlog));

  function openNewBlogEditor() {
    setEditingBlog(createEmptyBlog());
    setIsCreatingBlog(true);
    setBlogSlugTouched(false);
    setBlogPreviewMode(false);
  }

  function openExistingBlogEditor(post: BlogPost) {
    setEditingBlog(structuredClone(post));
    setIsCreatingBlog(false);
    setBlogSlugTouched(true);
    setBlogPreviewMode(false);
  }

  function discardBlogChanges() {
    if (isCreatingBlog) {
      setEditingBlog(null);
      setIsCreatingBlog(false);
      return;
    }
    if (savedBlog) {
      setEditingBlog(structuredClone(savedBlog));
      showToast({
        title: "Changes discarded",
        detail: "Reverted blog post to last saved version.",
      });
    }
  }

  async function saveBlogChanges() {
    if (!editingBlog) return;
    if (!editingBlog.title.trim()) {
      showToast({
        title: "Title required",
        detail: "Please enter a blog title before saving.",
        tone: "error",
      });
      return;
    }

    const payload: BlogPost = {
      ...editingBlog,
      slug: editingBlog.slug.trim() || slugifyTitle(editingBlog.title),
      imageAlt: editingBlog.imageAlt || editingBlog.title,
    };

    setSavingBlog(true);
    try {
      const res = await fetch(
        isCreatingBlog ? "/api/blogs" : `/api/blogs/${editingBlog.id}`,
        {
          method: isCreatingBlog ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        blog?: BlogPost;
        error?: string;
      };
      if (!res.ok || !data.blog) {
        throw new Error(data.error || "Failed to save blog post.");
      }

      if (isCreatingBlog) {
        setBlogs((prev) => [data.blog!, ...prev]);
        setIsCreatingBlog(false);
      } else {
        setBlogs((prev) =>
          prev.map((b) => (b.id === data.blog!.id ? data.blog! : b)),
        );
      }
      setEditingBlog(structuredClone(data.blog));
      setBlogSlugTouched(true);

      showToast({
        title:
          data.blog.status === "published"
            ? "Blog post published live"
            : "Draft saved",
        detail:
          data.blog.status === "published"
            ? `"${data.blog.title}" is now live on the website.`
            : `"${data.blog.title}" saved as Draft (hidden from public site).`,
        liveHref:
          data.blog.status === "published"
            ? `/blog/${data.blog.slug}`
            : undefined,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Save failed",
        detail: err instanceof Error ? err.message : "Could not save blog.",
        tone: "error",
      });
    } finally {
      setSavingBlog(false);
    }
  }

  async function confirmDeleteBlog() {
    if (!deleteTargetBlog) return;
    setDeletingBlog(true);
    try {
      const res = await fetch(`/api/blogs/${deleteTargetBlog.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Failed to delete blog post.");
      }
      setBlogs((prev) => prev.filter((b) => b.id !== deleteTargetBlog.id));
      if (editingBlog?.id === deleteTargetBlog.id) {
        setEditingBlog(null);
        setIsCreatingBlog(false);
      }
      showToast({
        title: "Blog post deleted",
        detail: `"${deleteTargetBlog.title}" was removed immediately from the public site.`,
        tone: "success",
      });
      setDeleteTargetBlog(null);
    } catch (err) {
      showToast({
        title: "Delete failed",
        detail: err instanceof Error ? err.message : "Could not delete blog.",
        tone: "error",
      });
    } finally {
      setDeletingBlog(false);
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Login Screen (Unauthenticated)
  // ──────────────────────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-surface-container-low flex flex-col justify-between">
        <header className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex items-center justify-between">
            <Link href="/" className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  corporate_fare
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-on-surface leading-none">
                  Flexespaces
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant leading-tight">
                  ADMIN CONSOLE
                </span>
              </div>
            </Link>
            <Link
              href="/"
              className="font-label text-label-md text-on-surface-variant hover:text-primary inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Public Website</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-gutter-md py-section-lg">
          <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-primary">
                RESTRICTED ACCESS · FLEXESPACES CMS
              </span>
              <h1 className="font-headline text-headline-md text-on-surface">
                Admin Dashboard Sign In
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Sign in to live-edit Gurugram properties and publish articles to
                the Flexespaces Journal.
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm flex items-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                  error
                </span>
                <span>{loginError}</span>
              </div>
            )}

            <form
              onSubmit={handleLogin}
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="admin-username"
                  className="font-label text-label-lg text-on-surface"
                >
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full rounded-sm border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="admin-password"
                  className="font-label text-label-lg text-on-surface"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-sm border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 font-label text-label-lg transition-colors duration-state-change disabled:opacity-60 mt-gutter-xs"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  lock_open
                </span>
                <span>{loggingIn ? "Signing In..." : "Sign In to Admin"}</span>
              </button>
            </form>
          </div>
        </main>

        <footer className="bg-surface border-t border-outline py-gutter-md text-center">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            FLEXESPACES · FLEXETTLE ECOSYSTEM ADMIN
          </span>
        </footer>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 2. Authenticated Admin Dashboard
  // ──────────────────────────────────────────────────────────────────────────
  const filteredBlogs =
    blogFilter === "all"
      ? blogs
      : blogs.filter((b) => b.status === blogFilter);

  const showFloatingSaveBar =
    (activeSection === "properties" && Boolean(propertyDraft)) ||
    (activeSection === "blogs" && Boolean(editingBlog));

  return (
    <div className="min-h-screen flex flex-col bg-surface pb-28">
      {/* Admin Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          {/* Brand + Role */}
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  admin_panel_settings
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-on-surface leading-none">
                  Flexespaces Admin
                </span>
                <span className="font-mono text-mono-sm text-primary leading-tight">
                  LIVE WYSIWYG CMS
                </span>
              </div>
            </div>

            {/* Section Switcher */}
            <nav
              aria-label="Admin Sections"
              className="flex items-center gap-gutter-xs bg-surface-container-low border border-outline rounded-sm p-1"
            >
              <button
                type="button"
                onClick={() => setActiveSection("properties")}
                className={`inline-flex items-center gap-gutter-xs rounded-sm px-gutter-md py-1.5 font-label text-label-md transition-colors duration-state-change ${
                  activeSection === "properties"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  domain
                </span>
                <span>Properties</span>
                <span
                  className={`font-mono text-mono-sm px-1.5 rounded-full tabular-nums ${
                    activeSection === "properties"
                      ? "bg-on-primary/20 text-on-primary"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {properties.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection("blogs")}
                className={`inline-flex items-center gap-gutter-xs rounded-sm px-gutter-md py-1.5 font-label text-label-md transition-colors duration-state-change ${
                  activeSection === "blogs"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  article
                </span>
                <span>Blogs</span>
                <span
                  className={`font-mono text-mono-sm px-1.5 rounded-full tabular-nums ${
                    activeSection === "blogs"
                      ? "bg-on-primary/20 text-on-primary"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {blogs.length}
                </span>
              </button>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-gutter-xs rounded-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline px-gutter-md py-gutter-xs min-h-9 font-label text-label-md transition-colors"
            >
              <span>View Public Site</span>
              <span className="material-symbols-outlined text-body-sm text-primary" aria-hidden="true">
                open_in_new
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-gutter-xs rounded-sm bg-surface hover:bg-error-container text-on-surface hover:text-on-error-container border border-outline px-gutter-md py-gutter-xs min-h-9 font-label text-label-md transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                logout
              </span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-6 z-50 max-w-md bg-surface border rounded-lg p-gutter-md flex items-start gap-gutter-sm ${
            toast.tone === "error" ? "border-error" : "border-primary"
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg shrink-0 ${
              toast.tone === "error" ? "text-error" : "text-primary"
            }`}
            aria-hidden="true"
          >
            {toast.tone === "error" ? "error" : "check_circle"}
          </span>
          <div className="flex flex-col gap-gutter-xs flex-1">
            <span className="font-title text-title-md text-on-surface">
              {toast.title}
            </span>
            {toast.detail && (
              <span className="font-body text-body-sm text-on-surface-variant">
                {toast.detail}
              </span>
            )}
            {toast.liveHref && (
              <Link
                href={toast.liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-1 pt-1"
              >
                <span>Open Live Page</span>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  open_in_new
                </span>
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────
          SECTION A: PROPERTIES MANAGEMENT (Update-Only for 3 Existing Spaces)
      ────────────────────────────────────────────────────────────────────── */}
      {activeSection === "properties" && (
        <div className="flex flex-col flex-1">
          {/* Sub-header: 3 Fixed Properties Selector + Edit/Preview Toggle */}
          <div className="bg-surface-container-low border-b border-outline">
            <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-primary">
                  PROPERTIES MANAGER · 3 EXISTING SPACES (UPDATE-ONLY)
                </span>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {properties.map((prop) => {
                    const isSelected = prop.id === selectedPropertyId;
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => selectProperty(prop.id)}
                        className={`inline-flex items-center gap-gutter-xs rounded-sm border px-gutter-md py-gutter-xs min-h-10 transition-colors duration-state-change ${
                          isSelected
                            ? "bg-primary-container border-primary text-on-primary-container"
                            : "bg-surface border-outline hover:border-outline-variant text-on-surface"
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-body-md text-primary"
                          aria-hidden="true"
                        >
                          {prop.type === "coworking" ? "domain" : "apartment"}
                        </span>
                        <span className="font-label text-label-md">
                          {prop.name}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant uppercase hidden sm:inline">
                          · {prop.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                <div className="inline-flex items-center rounded-sm border border-outline bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => setPropertyPreviewMode(false)}
                    className={`inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      !propertyPreviewMode
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      edit
                    </span>
                    <span>WYSIWYG Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPropertyPreviewMode(true)}
                    className={`inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      propertyPreviewMode
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      visibility
                    </span>
                    <span>Live Preview</span>
                  </button>
                </div>

                {propertyDraft && (
                  <Link
                    href={propertyDraft.publicRoute}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-sm bg-surface hover:bg-surface-container border border-outline px-gutter-md py-1.5 min-h-9 font-label text-label-md text-primary"
                  >
                    <span>Live Page</span>
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      open_in_new
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Inline WYSIWYG Helper Strip */}
          {!propertyPreviewMode && (
            <div className="bg-primary-container border-b border-outline">
              <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-on-primary-container inline-flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                    touch_app
                  </span>
                  <span>
                    Click any headline, address, table row, amenity, or metric
                    directly below to edit inline. Drag &amp; drop photos right
                    into the gallery.
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-on-primary-container">
                  EXACT 1:1 LIVE LAYOUT PARITY
                </span>
              </div>
            </div>
          )}

          {/* Exact Live Property Component Rendered in WYSIWYG Edit / Preview Mode */}
          {propertyDraft && (
            <PropertyDetailView
              property={propertyDraft}
              editable={!propertyPreviewMode}
              onChange={setPropertyDraft}
            />
          )}
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────
          SECTION B: BLOGS MANAGEMENT (Full CRUD)
      ────────────────────────────────────────────────────────────────────── */}
      {activeSection === "blogs" && (
        <div className="flex flex-col flex-1">
          {!editingBlog ? (
            /* Blog List View */
            <section className="flex-1 bg-surface-container-low">
              <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col gap-gutter-xl">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-primary">
                      BLOG MANAGER · FULL CRUD
                    </span>
                    <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                      Manage Journal Articles
                    </h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Create new articles, edit existing posts with rich blocks
                      and drag-and-drop images, switch between Draft and
                      Published, or delete posts immediately.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openNewBlogEditor}
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-11 font-label text-label-lg transition-colors shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add
                    </span>
                    <span>New Blog Post</span>
                  </button>
                </div>

                {/* Status Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="inline-flex items-center gap-gutter-xs">
                    {(["all", "published", "draft"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setBlogFilter(status)}
                        className={`rounded-full px-gutter-md py-gutter-xs font-mono text-mono-sm uppercase border transition-colors ${
                          blogFilter === status
                            ? "bg-primary-container border-primary text-on-primary-container"
                            : "bg-surface border-outline text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {status} (
                        {status === "all"
                          ? blogs.length
                          : blogs.filter((b) => b.status === status).length}
                        )
                      </button>
                    ))}
                  </div>
                </div>

                {/* Blog Posts Table */}
                <div className="w-full overflow-x-auto bg-surface border border-outline rounded-lg">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container border-b border-outline">
                      <tr>
                        <th scope="col" className="px-gutter-lg py-gutter-md">
                          <span className="font-label text-label-md text-on-surface uppercase">
                            Article
                          </span>
                        </th>
                        <th scope="col" className="px-gutter-lg py-gutter-md">
                          <span className="font-label text-label-md text-on-surface uppercase">
                            Author &amp; Date
                          </span>
                        </th>
                        <th scope="col" className="px-gutter-lg py-gutter-md">
                          <span className="font-label text-label-md text-on-surface uppercase">
                            Status
                          </span>
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-lg py-gutter-md text-right"
                        >
                          <span className="font-label text-label-md text-on-surface uppercase">
                            Actions
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline">
                      {filteredBlogs.map((post) => (
                        <tr
                          key={post.id}
                          className="hover:bg-surface-container-low transition-colors duration-state-change"
                        >
                          <td className="px-gutter-lg py-gutter-md">
                            <div className="flex items-center gap-gutter-md min-w-[280px]">
                              <img
                                src={post.image || "/images/hero-coworking.jpg"}
                                alt={post.imageAlt || post.title}
                                className="w-20 h-14 object-cover rounded-sm border border-outline shrink-0 block"
                              />
                              <div className="flex flex-col gap-gutter-xs">
                                <span className="font-title text-title-md text-on-surface">
                                  {post.title}
                                </span>
                                <span className="font-mono text-mono-sm text-on-surface-variant">
                                  /blog/{post.slug} · {post.category}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-body text-body-sm text-on-surface">
                                {post.author}
                              </span>
                              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                                {post.date}
                              </span>
                            </div>
                          </td>
                          <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-gutter-md py-gutter-xs font-mono text-mono-sm uppercase ${
                                post.status === "published"
                                  ? "bg-primary-container text-on-primary-container"
                                  : "bg-surface-container text-on-surface-variant border border-outline"
                              }`}
                            >
                              {post.status}
                            </span>
                          </td>
                          <td className="px-gutter-lg py-gutter-md whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-gutter-xs">
                              {post.status === "published" && (
                                <Link
                                  href={`/blog/${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View live post"
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-outline bg-surface hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                                >
                                  <span
                                    className="material-symbols-outlined text-body-md"
                                    aria-hidden="true"
                                  >
                                    open_in_new
                                  </span>
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() => openExistingBlogEditor(post)}
                                className="inline-flex items-center gap-1 rounded-sm border border-outline bg-surface hover:border-primary hover:text-primary px-gutter-md py-gutter-xs min-h-9 font-label text-label-md text-on-surface transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-body-md"
                                  aria-hidden="true"
                                >
                                  edit
                                </span>
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTargetBlog(post)}
                                className="inline-flex items-center gap-1 rounded-sm border border-outline bg-surface hover:bg-error-container hover:border-error hover:text-on-error-container px-gutter-sm py-gutter-xs min-h-9 font-label text-label-md text-on-surface-variant transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-body-md"
                                  aria-hidden="true"
                                >
                                  delete
                                </span>
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredBlogs.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-gutter-lg py-section-md text-center font-body text-body-md text-on-surface-variant"
                          >
                            No blog posts match this filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          ) : (
            /* Blog Editor (Create & Edit with WYSIWYG + Live Preview Toggle) */
            <div className="flex flex-col flex-1">
              <div className="bg-surface-container-low border-b border-outline">
                <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(null);
                        setIsCreatingBlog(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-sm bg-surface hover:bg-surface-container border border-outline px-gutter-md py-1.5 min-h-9 font-label text-label-md text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        arrow_back
                      </span>
                      <span>Back to Blog List</span>
                    </button>
                    <span className="font-mono text-mono-sm text-primary">
                      {isCreatingBlog
                        ? "CREATING NEW BLOG POST"
                        : `EDITING POST · /blog/${editingBlog.slug}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-gutter-sm">
                    <div className="inline-flex items-center rounded-sm border border-outline bg-surface p-0.5">
                      <button
                        type="button"
                        onClick={() => setBlogPreviewMode(false)}
                        className={`inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-sm font-label text-label-md transition-colors ${
                          !blogPreviewMode
                            ? "bg-primary text-on-primary"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          edit
                        </span>
                        <span>WYSIWYG Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlogPreviewMode(true)}
                        className={`inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-sm font-label text-label-md transition-colors ${
                          blogPreviewMode
                            ? "bg-primary text-on-primary"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          visibility
                        </span>
                        <span>Live Preview</span>
                      </button>
                    </div>

                    {!isCreatingBlog && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetBlog(editingBlog)}
                        className="inline-flex items-center gap-1 rounded-sm bg-surface hover:bg-error-container border border-outline hover:border-error text-on-surface-variant hover:text-on-error-container px-gutter-sm py-1.5 min-h-9 font-label text-label-md transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          delete
                        </span>
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <BlogPostView
                post={editingBlog}
                editable={!blogPreviewMode}
                slugTouched={blogSlugTouched}
                onSlugTouched={() => setBlogSlugTouched(true)}
                onChange={setEditingBlog}
              />
            </div>
          )}
        </div>
      )}

      {/* Delete Blog Confirmation Modal */}
      {deleteTargetBlog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-blog-dialog-title"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center px-gutter-md"
        >
          <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <div className="w-10 h-10 rounded-sm bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  warning
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  id="delete-blog-dialog-title"
                  className="font-headline text-headline-sm text-on-surface"
                >
                  Delete Blog Post?
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Are you sure you want to permanently delete{" "}
                  <strong className="font-semibold text-on-surface">
                    &ldquo;{deleteTargetBlog.title}&rdquo;
                  </strong>
                  ? It will be removed from the public website immediately.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
              <button
                type="button"
                disabled={deletingBlog}
                onClick={() => setDeleteTargetBlog(null)}
                className="rounded-sm bg-surface hover:bg-surface-container-low border border-outline-variant text-on-surface px-gutter-md py-gutter-xs min-h-10 font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBlog}
                onClick={() => void confirmDeleteBlog()}
                className="rounded-sm bg-error hover:opacity-90 text-on-error px-gutter-md py-gutter-xs min-h-10 font-label text-label-md disabled:opacity-50"
              >
                {deletingBlog ? "Deleting..." : "Delete Post"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prominent Sticky / Floating Save & Publish Bar */}
      {showFloatingSaveBar && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] max-w-4xl">
          <div className="bg-on-surface text-on-primary border border-outline-variant rounded-lg px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  (activeSection === "properties" && isPropertyDirty) ||
                  (activeSection === "blogs" && isBlogDirty)
                    ? "bg-primary-container"
                    : "bg-surface-container-high/50"
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-lg text-on-primary leading-tight">
                  {activeSection === "properties"
                    ? propertyDraft?.name
                    : editingBlog?.title || "Untitled Blog Post"}
                </span>
                <span className="font-mono text-mono-sm text-surface-container-high">
                  {activeSection === "properties"
                    ? isPropertyDirty
                      ? "UNSAVED PROPERTY CHANGES"
                      : "ALL CHANGES LIVE"
                    : isCreatingBlog
                      ? "NEW ARTICLE — READY TO PUBLISH"
                      : isBlogDirty
                        ? "UNSAVED ARTICLE CHANGES"
                        : "SAVED & SYNCED"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                disabled={
                  activeSection === "properties"
                    ? !isPropertyDirty || savingProperty
                    : !isBlogDirty || savingBlog
                }
                onClick={
                  activeSection === "properties"
                    ? discardPropertyChanges
                    : discardBlogChanges
                }
                className="rounded-sm border border-outline-variant text-on-primary hover:bg-on-surface-variant/30 disabled:opacity-40 px-gutter-md py-gutter-xs min-h-10 font-label text-label-md transition-colors"
              >
                Discard Changes
              </button>

              <button
                type="button"
                disabled={
                  activeSection === "properties" ? savingProperty : savingBlog
                }
                onClick={() =>
                  void (activeSection === "properties"
                    ? savePropertyChanges()
                    : saveBlogChanges())
                }
                className="inline-flex items-center justify-center gap-gutter-xs rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-xs min-h-10 font-label text-label-lg transition-colors disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  publish
                </span>
                <span>
                  {(activeSection === "properties" && savingProperty) ||
                  (activeSection === "blogs" && savingBlog)
                    ? "Publishing..."
                    : "Save & Publish Changes"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

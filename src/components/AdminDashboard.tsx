"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatBlogDate, getTodayBlogDate } from "@/lib/date";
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
  const today = getTodayBlogDate();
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

  const [activeSection, setActiveSection] =
    useState<AdminSection>("properties");

  // Properties state (strictly the 3 existing properties — update only)
  const [properties, setProperties] =
    useState<PropertyData[]>(initialProperties);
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
            ? `/blogs/${data.blog.slug}`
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
      <div className="min-h-screen bg-light-surface-container-low flex flex-col justify-between">
        <header className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin h-20 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  corporate_fare
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg font-semibold tracking-tight leading-none text-light-on-surface">
                  FLEXESPACES
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tracking-wider uppercase leading-tight mt-0.5">
                  ADMIN CONSOLE
                </span>
              </div>
            </Link>
            <Link
              href="/"
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1.5 transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span>Back to Public Website</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 py-section-lg">
          <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                Restricted Access · Flexespaces CMS
              </span>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Admin Dashboard Sign In
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Sign in to live-edit Gurugram properties and publish articles to
                the Flexespaces Journal.
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded bg-light-error-container text-light-on-error-container px-4 py-2.5 font-body text-body-sm flex items-center gap-2"
              >
                <span
                  className="material-symbols-outlined text-[18px] shrink-0"
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-username"
                  className="font-label text-label-lg text-light-on-surface"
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
                  placeholder="Enter admin username"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-password"
                  className="font-label text-label-lg text-light-on-surface"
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
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change disabled:opacity-60 mt-1"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  lock_open
                </span>
                <span>{loggingIn ? "Signing In..." : "Sign In to Admin"}</span>
              </button>
            </form>
          </div>
        </main>

        <footer className="bg-light-surface border-t border-light-outline-variant py-4 text-center">
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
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
    <div className="min-h-screen flex flex-col bg-light-surface pb-28">
      {/* Admin Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-4 flex flex-wrap items-center justify-between gap-4">
          {/* Brand + Role */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  admin_panel_settings
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg font-semibold tracking-tight leading-none text-light-on-surface">
                  FLEXESPACES ADMIN
                </span>
                <span className="font-label text-label-sm text-light-primary tracking-wider uppercase leading-tight mt-0.5">
                  LIVE WYSIWYG CMS
                </span>
              </div>
            </div>

            {/* Section Switcher */}
            <nav
              aria-label="Admin Sections"
              className="flex items-center gap-1 bg-light-surface-container-low border border-light-outline-variant rounded p-1"
            >
              <button
                type="button"
                onClick={() => setActiveSection("properties")}
                className={`inline-flex items-center gap-1.5 rounded px-4 py-1.5 font-label text-label-md transition-colors duration-state-change ${
                  activeSection === "properties"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  domain
                </span>
                <span>Properties</span>
                <span
                  className={`font-mono text-label-sm px-1.5 rounded-full tabular-nums ${
                    activeSection === "properties"
                      ? "bg-light-on-primary/20 text-light-on-primary"
                      : "bg-light-surface-container text-light-on-surface-variant"
                  }`}
                >
                  {properties.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection("blogs")}
                className={`inline-flex items-center gap-1.5 rounded px-4 py-1.5 font-label text-label-md transition-colors duration-state-change ${
                  activeSection === "blogs"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  article
                </span>
                <span>Blogs</span>
                <span
                  className={`font-mono text-label-sm px-1.5 rounded-full tabular-nums ${
                    activeSection === "blogs"
                      ? "bg-light-on-primary/20 text-light-on-primary"
                      : "bg-light-surface-container text-light-on-surface-variant"
                  }`}
                >
                  {blogs.length}
                </span>
              </button>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-4 py-2 min-h-10 font-label text-label-md transition-colors"
            >
              <span>View Public Site</span>
              <span
                className="material-symbols-outlined text-[14px] text-light-primary"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded bg-light-surface hover:bg-light-error-container text-light-on-surface hover:text-light-on-error-container border border-light-outline-variant px-4 py-2 min-h-10 font-label text-label-md transition-colors"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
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
          className={`fixed top-20 right-6 z-50 max-w-md bg-light-surface border rounded-lg p-4 shadow-ambient flex items-start gap-3 ${
            toast.tone === "error"
              ? "border-light-error"
              : "border-light-primary"
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${
              toast.tone === "error"
                ? "text-light-error"
                : "text-light-primary"
            }`}
            aria-hidden="true"
          >
            {toast.tone === "error" ? "error" : "check_circle"}
          </span>
          <div className="flex flex-col gap-1 flex-1">
            <span className="font-title text-title-md text-light-on-surface">
              {toast.title}
            </span>
            {toast.detail && (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {toast.detail}
              </span>
            )}
            {toast.liveHref && (
              <Link
                href={toast.liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-md text-light-primary hover:text-light-primary-hover inline-flex items-center gap-1 pt-1"
              >
                <span>Open Live Page</span>
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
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
          <div className="bg-light-surface-container-low border-b border-light-outline-variant">
            <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                  Properties Manager · 3 Existing Spaces (Update-Only)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {properties.map((prop) => {
                    const isSelected = prop.id === selectedPropertyId;
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => selectProperty(prop.id)}
                        className={`inline-flex items-center gap-1.5 rounded border px-4 py-2 min-h-10 transition-colors duration-state-change ${
                          isSelected
                            ? "bg-light-primary-container border-light-primary text-light-on-primary-container"
                            : "bg-light-surface border-light-outline-variant hover:border-light-primary text-light-on-surface"
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-[18px] text-light-primary"
                          aria-hidden="true"
                        >
                          {prop.type === "coworking" ? "domain" : "apartment"}
                        </span>
                        <span className="font-label text-label-md">
                          {prop.name}
                        </span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant uppercase hidden sm:inline">
                          · {prop.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => setPropertyPreviewMode(false)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                      !propertyPreviewMode
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[15px]"
                      aria-hidden="true"
                    >
                      edit
                    </span>
                    <span>WYSIWYG Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPropertyPreviewMode(true)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                      propertyPreviewMode
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[15px]"
                      aria-hidden="true"
                    >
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
                    className="inline-flex items-center gap-1 rounded bg-light-surface hover:bg-light-primary-container border border-light-primary px-4 py-1.5 min-h-10 font-label text-label-md text-light-primary transition-colors"
                  >
                    <span>Live Page</span>
                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Inline WYSIWYG Helper Strip */}
          {!propertyPreviewMode && (
            <div className="bg-light-primary-container border-b border-light-outline-variant">
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-primary-container inline-flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-[16px] text-light-primary"
                    aria-hidden="true"
                  >
                    touch_app
                  </span>
                  <span>
                    Click any headline, address, table row, amenity, or metric
                    directly below to edit inline. Drag &amp; drop photos right
                    into the gallery.
                  </span>
                </span>
                <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-primary-container">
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
            <section className="flex-1 bg-light-surface-container-low">
              <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md tracking-wider uppercase text-light-primary">
                      Blog Manager · Full CRUD
                    </span>
                    <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      Manage Journal Articles
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Create new articles, edit existing posts with rich blocks
                      and drag-and-drop images, switch between Draft and
                      Published, or delete posts immediately.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openNewBlogEditor}
                    className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors shrink-0"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      add
                    </span>
                    <span>New Blog Post</span>
                  </button>
                </div>

                {/* Status Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-2">
                    {(["all", "published", "draft"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setBlogFilter(status)}
                        className={`rounded-full px-4 py-1.5 font-label text-label-md uppercase border transition-colors ${
                          blogFilter === status
                            ? "bg-light-primary-container border-light-primary text-light-on-primary-container"
                            : "bg-light-surface border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface"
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
                <div className="w-full overflow-x-auto bg-light-surface border border-light-outline-variant rounded-lg">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-6 py-4">
                          <span className="font-label text-label-md text-light-on-surface uppercase">
                            Article
                          </span>
                        </th>
                        <th scope="col" className="px-6 py-4">
                          <span className="font-label text-label-md text-light-on-surface uppercase">
                            Author &amp; Date
                          </span>
                        </th>
                        <th scope="col" className="px-6 py-4">
                          <span className="font-label text-label-md text-light-on-surface uppercase">
                            Status
                          </span>
                        </th>
                        <th scope="col" className="px-6 py-4 text-right">
                          <span className="font-label text-label-md text-light-on-surface uppercase">
                            Actions
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredBlogs.map((post) => (
                        <tr
                          key={post.id}
                          className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4 min-w-[280px]">
                              <img
                                src={post.image || "/images/hero-coworking.jpg"}
                                alt={post.imageAlt || post.title}
                                width={160}
                                height={112}
                                loading="lazy"
                                decoding="async"
                                className="w-20 h-14 object-cover rounded border border-light-outline-variant shrink-0 block"
                              />
                              <div className="flex flex-col gap-1">
                                <span className="font-title text-title-md text-light-on-surface">
                                  {post.title}
                                </span>
                                <span className="font-mono text-label-sm text-light-on-surface-variant">
                                  /blogs/{post.slug} · {post.category}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-body text-body-sm text-light-on-surface">
                                {post.author}
                              </span>
                              <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                                {formatBlogDate(post.date)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-md uppercase ${
                                post.status === "published"
                                  ? "bg-light-primary-container text-light-on-primary-container"
                                  : "bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant"
                              }`}
                            >
                              {post.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {post.status === "published" && (
                                <Link
                                  href={`/blogs/${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View live post"
                                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary text-light-on-surface-variant hover:text-light-primary transition-colors"
                                >
                                  <span
                                    className="material-symbols-outlined text-[16px]"
                                    aria-hidden="true"
                                  >
                                    open_in_new
                                  </span>
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() => openExistingBlogEditor(post)}
                                className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary hover:text-light-primary px-3 py-1.5 min-h-9 font-label text-label-md text-light-on-surface transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-[16px]"
                                  aria-hidden="true"
                                >
                                  edit
                                </span>
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTargetBlog(post)}
                                className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface hover:bg-light-error-container hover:border-light-error hover:text-light-on-error-container px-3 py-1.5 min-h-9 font-label text-label-md text-light-on-surface-variant transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-[16px]"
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
                            className="px-6 py-section-sm text-center font-body text-body-md text-light-on-surface-variant"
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
              <div className="bg-light-surface-container-low border-b border-light-outline-variant">
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(null);
                        setIsCreatingBlog(false);
                      }}
                      className="inline-flex items-center gap-1 rounded bg-light-surface hover:border-light-primary hover:text-light-primary border border-light-outline-variant px-4 py-1.5 min-h-10 font-label text-label-md text-light-on-surface transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_back
                      </span>
                      <span>Back to Blog List</span>
                    </button>
                    <span className="font-mono text-label-sm uppercase tracking-wider text-light-primary">
                      {isCreatingBlog
                        ? "CREATING NEW BLOG POST"
                        : `EDITING POST · /blogs/${editingBlog.slug}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface p-0.5">
                      <button
                        type="button"
                        onClick={() => setBlogPreviewMode(false)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                          !blogPreviewMode
                            ? "bg-light-primary text-light-on-primary"
                            : "text-light-on-surface-variant hover:text-light-on-surface"
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-[15px]"
                          aria-hidden="true"
                        >
                          edit
                        </span>
                        <span>WYSIWYG Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlogPreviewMode(true)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                          blogPreviewMode
                            ? "bg-light-primary text-light-on-primary"
                            : "text-light-on-surface-variant hover:text-light-on-surface"
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-[15px]"
                          aria-hidden="true"
                        >
                          visibility
                        </span>
                        <span>Live Preview</span>
                      </button>
                    </div>

                    {!isCreatingBlog && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetBlog(editingBlog)}
                        className="inline-flex items-center gap-1 rounded bg-light-surface hover:bg-light-error-container border border-light-outline-variant hover:border-light-error text-light-on-surface-variant hover:text-light-on-error-container px-3 py-1.5 min-h-10 font-label text-label-md transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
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
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center px-5"
        >
          <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 shadow-ambient">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  warning
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h2
                  id="delete-blog-dialog-title"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  Delete Blog Post?
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Are you sure you want to permanently delete{" "}
                  <strong className="font-semibold text-light-on-surface">
                    &ldquo;{deleteTargetBlog.title}&rdquo;
                  </strong>
                  ? It will be removed from the public website immediately.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={deletingBlog}
                onClick={() => setDeleteTargetBlog(null)}
                className="rounded bg-light-surface hover:bg-light-surface-container-low border border-light-outline-variant text-light-on-surface px-4 py-2 min-h-10 font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBlog}
                onClick={() => void confirmDeleteBlog()}
                className="rounded bg-light-error hover:opacity-90 text-light-on-error px-4 py-2 min-h-10 font-label text-label-md disabled:opacity-50"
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
          <div className="bg-light-on-surface text-light-on-primary border border-light-outline rounded-lg px-6 py-4 shadow-ambient flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  (activeSection === "properties" && isPropertyDirty) ||
                  (activeSection === "blogs" && isBlogDirty)
                    ? "bg-light-primary-container"
                    : "bg-light-surface-container-high/50"
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-lg text-light-on-primary leading-tight">
                  {activeSection === "properties"
                    ? propertyDraft?.name
                    : editingBlog?.title || "Untitled Blog Post"}
                </span>
                <span className="font-mono text-label-sm uppercase tracking-wider text-light-surface-container-high">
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

            <div className="flex flex-wrap items-center gap-2">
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
                className="rounded border border-light-outline text-light-on-primary hover:bg-light-on-surface-variant/30 disabled:opacity-40 px-4 py-2 min-h-10 font-label text-label-md transition-colors"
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
                className="inline-flex items-center justify-center gap-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 min-h-10 font-label text-label-lg transition-colors disabled:opacity-60"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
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

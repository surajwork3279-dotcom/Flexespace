"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { AllSettingsBundle } from "@/lib/db/settings";
import type {
  BlogPost,
  CmsPage,
  PermissionKey,
  PropertyData,
  PublicCmsUser,
  TrackingSettings,
} from "@/lib/types";
import { BackupRevisionsManager } from "./admin/BackupRevisionsManager";
import { BlogManager } from "./admin/BlogManager";
import { MediaLibraryManager } from "./admin/MediaLibraryManager";
import { PagesManager } from "./admin/PagesManager";
import { SchemaManager } from "./admin/SchemaManager";
import { SeoManager } from "./admin/SeoManager";
import { TechnicalSeoManager } from "./admin/TechnicalSeoManager";
import { TrackingManager } from "./admin/TrackingManager";
import { UsersPermissionsManager } from "./admin/UsersPermissionsManager";
import { WebsiteSettingsManager } from "./admin/WebsiteSettingsManager";
import { BrandLogoMark } from "./BrandLogoMark";
import { PropertyDetailView } from "./PropertyDetailView";

type AdminSectionKey =
  | "pages"
  | "page_builder"
  | "properties"
  | "seo"
  | "schema"
  | "technical_seo"
  | "blogs"
  | "media"
  | "tracking"
  | "settings"
  | "users"
  | "backups";

interface NavItemDef {
  id: AdminSectionKey;
  label: string;
  icon: string;
  requiredPermission: PermissionKey;
}

const ADMIN_NAV_ITEMS: NavItemDef[] = [
  { id: "pages", label: "Page Management", icon: "description", requiredPermission: "pages:read" },
  { id: "page_builder", label: "Page Builder", icon: "view_quilt", requiredPermission: "pages:read" },
  { id: "properties", label: "Properties (3 Hubs)", icon: "corporate_fare", requiredPermission: "pages:read" },
  { id: "seo", label: "SEO Management", icon: "search", requiredPermission: "seo:read" },
  { id: "schema", label: "Schema Management", icon: "data_object", requiredPermission: "schema:read" },
  { id: "technical_seo", label: "Technical SEO", icon: "alt_route", requiredPermission: "technical_seo:read" },
  { id: "blogs", label: "Blog Management", icon: "article", requiredPermission: "blogs:read" },
  { id: "media", label: "Media Library", icon: "photo_library", requiredPermission: "media:read" },
  { id: "tracking", label: "Tracking & Integrations", icon: "analytics", requiredPermission: "tracking:read" },
  { id: "settings", label: "Website Settings", icon: "settings", requiredPermission: "settings:read" },
  { id: "users", label: "Users & Permissions", icon: "admin_panel_settings", requiredPermission: "users:manage" },
  { id: "backups", label: "Backup & Revisions", icon: "history", requiredPermission: "revisions:read" },
];

interface AdminDashboardProps {
  initialUser: PublicCmsUser | null;
  initialPages: CmsPage[];
  initialProperties: PropertyData[];
  initialBlogs: BlogPost[];
  initialSettings: AllSettingsBundle | null;
}

export function AdminDashboard({
  initialUser,
  initialPages,
  initialProperties,
  initialBlogs,
  initialSettings,
}: AdminDashboardProps) {
  const [user, setUser] = useState<PublicCmsUser | null>(initialUser);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSectionKey>("pages");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [pages, setPages] = useState<CmsPage[]>(initialPages);
  const [properties, setProperties] = useState<PropertyData[]>(initialProperties);
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [settings, setSettings] = useState<AllSettingsBundle | null>(
    initialSettings,
  );

  // Properties WYSIWYG state (preserved)
  const [selectedPropId, setSelectedPropId] =
    useState<PropertyData["id"]>("sector-32");
  const [propDraft, setPropDraft] = useState<PropertyData | null>(
    initialProperties[0] || null,
  );
  const [savingProp, setSavingProp] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(
    null,
  );

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  }, []);

  const refreshAllData = useCallback(async () => {
    const [pagesRes, propsRes, blogsRes, settingsRes] = await Promise.all([
      fetch("/api/pages"),
      fetch("/api/properties"),
      fetch("/api/blogs"),
      fetch("/api/settings"),
    ]);
    if (pagesRes.ok) {
      const d = (await pagesRes.json()) as { pages?: CmsPage[] };
      setPages(d.pages || []);
    }
    if (propsRes.ok) {
      const d = (await propsRes.json()) as { properties?: PropertyData[] };
      const list = d.properties || [];
      setProperties(list);
      const curr = list.find((p) => p.id === selectedPropId) || list[0] || null;
      setPropDraft(curr ? (JSON.parse(JSON.stringify(curr)) as PropertyData) : null);
    }
    if (blogsRes.ok) {
      const d = (await blogsRes.json()) as { blogs?: BlogPost[] };
      setBlogs(d.blogs || []);
    }
    if (settingsRes.ok) {
      const d = (await settingsRes.json()) as { settings?: AllSettingsBundle };
      if (d.settings) setSettings(d.settings);
    }
  }, [selectedPropId]);

  useEffect(() => {
    const found = properties.find((p) => p.id === selectedPropId);
    if (found) {
      setPropDraft(JSON.parse(JSON.stringify(found)) as PropertyData);
    }
  }, [selectedPropId, properties]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: PublicCmsUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }
      setUser(data.user);
      setPassword("");
      await refreshAllData();
    } catch {
      setLoginError("Unable to reach authentication service.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setUser(null);
    setPages([]);
    setBlogs([]);
    setProperties([]);
    setSettings(null);
  }

  async function handleSaveSetting(
    key: keyof AllSettingsBundle,
    value: unknown,
  ): Promise<boolean> {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      value?: unknown;
      error?: string;
    };
    if (!res.ok) {
      notify(data.error || "Failed to save setting.", true);
      return false;
    }
    setSettings((prev) => (prev ? { ...prev, [key]: data.value } : prev));
    notify(`Saved "${key}" settings cleanly.`);
    return true;
  }

  async function handleSaveProperty() {
    if (!propDraft) return;
    setSavingProp(true);
    try {
      const res = await fetch(`/api/properties/${propDraft.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(propDraft),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        property?: PropertyData;
        error?: string;
      };
      if (!res.ok || !data.property) {
        notify(data.error || "Failed to save property.", true);
        return;
      }
      setProperties((prev) =>
        prev.map((p) => (p.id === data.property!.id ? data.property! : p)),
      );
      notify(`Saved "${data.property.name}" cleanly.`);
    } finally {
      setSavingProp(false);
    }
  }

  // Login Gate
  if (!user) {
    return (
      <main className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-lg bg-light-surface border border-light-outline-variant p-8 flex flex-col gap-6 shadow-ambient">
          <div className="flex items-center gap-3">
            <BrandLogoMark className="h-9 w-auto shrink-0" />
            <div>
              <h1 className="font-headline text-headline-sm text-light-on-surface">
                Flexespaces CMS &amp; SEO
              </h1>
              <p className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Admin · SEO Manager · Editor Sign-In
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="flex flex-col gap-4">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Username or Email
              </label>
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="rounded bg-light-error-container border border-light-error/30 px-3.5 py-2.5 font-body text-body-sm text-light-on-error-container">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-3 min-h-11 font-label text-label-lg transition-colors disabled:opacity-50"
            >
              {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
            <Link href="/" className="text-light-primary hover:underline font-label">
              ← Return to Live Website
            </Link>
            <span className="font-mono text-label-sm text-light-on-surface-variant">
              RBAC Secured
            </span>
          </div>
        </div>
      </main>
    );
  }

  const allowedNavItems = ADMIN_NAV_ITEMS.filter((item) =>
    user.permissions.includes(item.requiredPermission),
  );
  const canEditProperties = user.permissions.includes("properties:write");

  return (
    <div className="min-h-screen bg-light-surface-container-low flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrandLogoMark className="h-7 w-auto" />
          <span className="font-headline text-title-md text-light-on-surface">
            FLEXESPACES CMS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((p) => !p)}
          className="w-10 h-10 rounded border border-light-outline-variant flex items-center justify-center"
          aria-label="Toggle admin sidebar"
        >
          <span className="material-symbols-outlined text-[20px]">
            {mobileNavOpen ? "close" : "menu"}
          </span>
        </button>
      </header>

      {/* Left Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "block" : "hidden"
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-light-surface border-r border-light-outline-variant lg:sticky lg:top-0 lg:h-screen`}
      >
        <div className="hidden lg:flex items-center gap-2.5 px-5 h-16 border-b border-light-outline-variant">
          <BrandLogoMark className="h-8 w-auto shrink-0" />
          <div className="min-w-0">
            <div className="font-headline text-title-md text-light-on-surface leading-none">
              FLEXESPACES
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-light-primary mt-0.5">
              CMS &amp; SEO PLATFORM
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
          {allowedNavItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded flex items-center gap-2.5 text-left font-label text-label-md transition-colors ${
                  active
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[19px]">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-light-outline-variant flex flex-col gap-2.5 bg-light-surface-container-low">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-label text-label-md text-light-on-surface truncate">
                {user.fullName}
              </div>
              <div className="font-mono text-label-sm uppercase text-light-primary">
                {user.role.replace("_", " ")}
              </div>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open live website"
              className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface flex items-center justify-center hover:border-light-primary"
            >
              <span className="material-symbols-outlined text-[16px]">
                open_in_new
              </span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full rounded border border-light-outline-variant bg-light-surface hover:border-light-error hover:text-light-error py-1.5 font-label text-label-sm transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {settings?.site_global.discourageSearchEngines && (
          <div className="bg-light-error text-light-on-error px-5 py-2.5 font-label text-label-md flex items-center justify-between gap-3">
            <span>
              WARNING: Global Search Engine Visibility Guard is ON — site is currently outputting noindex &amp; Disallow: /.
            </span>
            <button
              type="button"
              onClick={() => setActiveSection("technical_seo")}
              className="underline shrink-0"
            >
              Review Indexing
            </button>
          </div>
        )}

        <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto">
          {!settings ? (
            <div className="p-10 text-center font-body text-body-md text-light-on-surface-variant">
              Loading CMS workspace...
            </div>
          ) : (
            <>
              {activeSection === "pages" && (
                <PagesManager
                  user={user}
                  pages={pages}
                  siteGlobal={settings.site_global}
                  globalTestimonials={settings.global_testimonials}
                  globalFaqs={settings.global_faqs}
                  onPagesChanged={setPages}
                  onNotify={notify}
                />
              )}

              {activeSection === "page_builder" && (
                <PagesManager
                  user={user}
                  pages={pages}
                  siteGlobal={settings.site_global}
                  globalTestimonials={settings.global_testimonials}
                  globalFaqs={settings.global_faqs}
                  initialSelectedPageId={pages[0]?.id || null}
                  initialSubTab="builder"
                  onPagesChanged={setPages}
                  onNotify={notify}
                />
              )}

              {activeSection === "properties" && (
                <div className="flex flex-col gap-5 pb-20">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        Properties WYSIWYG Editor (3 Existing Hubs)
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Direct inline editing of Sector 32, Udyog Vihar, and Flexespaces Residences.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {properties.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPropId(p.id)}
                          className={`rounded px-3.5 py-2 font-label text-label-md ${
                            selectedPropId === p.id
                              ? "bg-light-primary text-light-on-primary"
                              : "bg-light-surface border border-light-outline-variant"
                          }`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {propDraft && (
                    <div className="rounded-lg border border-light-outline-variant overflow-hidden bg-light-surface">
                      <PropertyDetailView
                        property={propDraft}
                        editable={canEditProperties}
                        onChange={setPropDraft}
                      />
                    </div>
                  )}

                  {canEditProperties && propDraft && (
                    <div className="fixed bottom-4 left-4 right-4 lg:left-72 z-30 rounded-lg bg-light-on-surface text-light-on-primary px-5 py-3.5 flex items-center justify-between shadow-ambient">
                      <span className="font-label text-label-md">
                        Editing Property: {propDraft.name}
                      </span>
                      <button
                        type="button"
                        disabled={savingProp}
                        onClick={() => void handleSaveProperty()}
                        className="rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-5 py-2 font-label text-label-md"
                      >
                        {savingProp ? "Saving..." : "Save & Publish Property"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeSection === "seo" && (
                <SeoManager
                  user={user}
                  pages={pages}
                  blogs={blogs}
                  siteGlobal={settings.site_global}
                  onPagesChanged={setPages}
                  onBlogsChanged={setBlogs}
                  onNotify={notify}
                />
              )}

              {activeSection === "schema" && (
                <SchemaManager
                  user={user}
                  pages={pages}
                  blogs={blogs}
                  siteGlobal={settings.site_global}
                  onPagesChanged={setPages}
                  onBlogsChanged={setBlogs}
                  onNotify={notify}
                />
              )}

              {activeSection === "technical_seo" && (
                <TechnicalSeoManager
                  user={user}
                  pages={pages}
                  blogs={blogs}
                  siteGlobal={settings.site_global}
                  robotsTxt={settings.robots_txt}
                  onUpdateSetting={handleSaveSetting}
                  onPagesChanged={setPages}
                  onNotify={notify}
                />
              )}

              {activeSection === "blogs" && (
                <BlogManager
                  user={user}
                  blogs={blogs}
                  siteGlobal={settings.site_global}
                  onBlogsChanged={setBlogs}
                  onNotify={notify}
                />
              )}

              {activeSection === "media" && (
                <MediaLibraryManager user={user} onNotify={notify} />
              )}

              {activeSection === "tracking" && (
                <TrackingManager
                  user={user}
                  tracking={settings.tracking}
                  onSaveTracking={(next: TrackingSettings) =>
                    handleSaveSetting("tracking", next)
                  }
                />
              )}

              {activeSection === "settings" && (
                <WebsiteSettingsManager
                  user={user}
                  siteGlobal={settings.site_global}
                  navigation={settings.navigation}
                  testimonials={settings.global_testimonials}
                  faqs={settings.global_faqs}
                  onSaveSetting={handleSaveSetting}
                />
              )}

              {activeSection === "users" && (
                <UsersPermissionsManager currentUser={user} onNotify={notify} />
              )}

              {activeSection === "backups" && (
                <BackupRevisionsManager
                  user={user}
                  onRefreshAll={refreshAllData}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-5 right-5 z-50 rounded-lg px-4 py-3 font-label text-label-md shadow-ambient border ${
            toast.isError
              ? "bg-light-error text-light-on-error border-light-error"
              : "bg-light-on-surface text-light-on-primary border-light-on-surface"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}

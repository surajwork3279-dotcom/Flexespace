import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasPermission, requireAuth, requirePermission } from "@/lib/auth";
import {
  validateHtmlSnippet,
  validateTrackingSettings,
} from "@/lib/seo/html-validator";
import {
  createRevision,
  getAllSettings,
  recordAuditLog,
  setSetting,
  type AllSettingsBundle,
  type SettingKey,
} from "@/lib/store";
import type { SiteGlobalSettings, TrackingSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set<SettingKey>([
  "site_global",
  "navigation",
  "robots_txt",
  "tracking",
  "global_testimonials",
  "global_faqs",
]);

export async function GET() {
  const auth = await requirePermission("settings:read");
  if (auth.errorResponse) return auth.errorResponse;

  const settings = await getAllSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const user = auth.user;

  try {
    const body = (await request.json()) as {
      key?: SettingKey;
      value?: unknown;
      changeSummary?: string;
    };

    if (!body.key || !ALLOWED_KEYS.has(body.key)) {
      return NextResponse.json(
        { ok: false, error: "Invalid settings key." },
        { status: 400 },
      );
    }

    const key = body.key;
    const currentSettings = await getAllSettings();

    // Key-specific RBAC enforcement
    if (key === "site_global" || key === "navigation") {
      if (!hasPermission(user, "settings:write_global")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden: role "${user.role}" cannot modify "${key}".`,
          },
          { status: 403 },
        );
      }
      if (key === "site_global") {
        const val = body.value as SiteGlobalSettings;
        if (val.globalCustomHead?.trim()) {
          const h = validateHtmlSnippet(val.globalCustomHead, "head");
          if (!h.valid) {
            return NextResponse.json(
              { ok: false, error: h.errors.join(" ") },
              { status: 400 },
            );
          }
        }
        if (val.globalCustomFooter?.trim()) {
          const f = validateHtmlSnippet(val.globalCustomFooter, "footer");
          if (!f.valid) {
            return NextResponse.json(
              { ok: false, error: f.errors.join(" ") },
              { status: 400 },
            );
          }
        }
      }
    } else if (key === "robots_txt") {
      if (!hasPermission(user, "technical_seo:write")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden: role "${user.role}" cannot modify robots.txt.`,
          },
          { status: 403 },
        );
      }
    } else if (key === "tracking") {
      if (!hasPermission(user, "tracking:write")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden: role "${user.role}" cannot modify Tracking & Integrations.`,
          },
          { status: 403 },
        );
      }
      const nextTracking = body.value as TrackingSettings;
      const prevCustom = JSON.stringify(
        currentSettings.tracking.approvedCustomTags || [],
      );
      const nextCustom = JSON.stringify(nextTracking.approvedCustomTags || []);
      if (
        prevCustom !== nextCustom &&
        !hasPermission(user, "tracking:custom_scripts")
      ) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Forbidden: only Admins can add or modify custom raw tracking scripts.",
          },
          { status: 403 },
        );
      }
      const check = validateTrackingSettings(nextTracking);
      if (!check.valid) {
        return NextResponse.json(
          { ok: false, error: check.errors.join(" "), warnings: check.warnings },
          { status: 400 },
        );
      }
    } else if (key === "global_testimonials" || key === "global_faqs") {
      if (!hasPermission(user, "settings:write_content")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden: role "${user.role}" cannot modify "${key}".`,
          },
          { status: 403 },
        );
      }
    }

    const saved = await setSetting(
      key,
      body.value as AllSettingsBundle[typeof key],
      user.username,
    );

    await createRevision({
      entityType: "settings",
      entityId: key,
      snapshot: saved,
      changeSummary: body.changeSummary?.trim() || `Updated setting "${key}"`,
      actor: user,
    });

    await recordAuditLog({
      user,
      action: "update_settings",
      entityType: "settings",
      entityId: key,
    });

    revalidatePath("/", "layout");
    revalidatePath("/robots.txt");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, key, value: saved });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to save settings.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

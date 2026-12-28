import type { TrackingSettings } from "@/lib/types";

export interface SnippetValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const ALLOWED_HEAD_TAGS = new Set([
  "meta",
  "link",
  "script",
  "style",
  "noscript",
]);

const VOID_TAGS = new Set(["meta", "link", "img", "br", "hr", "input"]);

export function validateTrackingSettings(
  settings: TrackingSettings,
): SnippetValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (settings.gtmEnabled) {
    if (!/^GTM-[A-Z0-9]+$/i.test(settings.gtmContainerId.trim())) {
      errors.push('Invalid GTM Container ID. Expected format like "GTM-XXXXXXX".');
    }
  }

  if (settings.ga4Enabled) {
    if (!/^G-[A-Z0-9]+$/i.test(settings.ga4MeasurementId.trim())) {
      errors.push('Invalid GA4 Measurement ID. Expected format like "G-XXXXXXXXXX".');
    }
    if (settings.gtmEnabled) {
      warnings.push(
        "Both GTM and direct GA4 are enabled. Ensure GA4 is not double-fired inside your GTM container.",
      );
    }
  }

  if (settings.googleAdsEnabled) {
    if (!/^AW-[0-9]+$/i.test(settings.googleAdsConversionId.trim())) {
      errors.push('Invalid Google Ads Conversion ID. Expected format like "AW-123456789".');
    }
  }

  if (settings.metaPixelEnabled) {
    if (!/^[0-9]{10,20}$/.test(settings.metaPixelId.trim())) {
      errors.push("Invalid Meta Pixel ID. Expected a 10–20 digit numeric ID.");
    }
  }

  for (const tag of settings.approvedCustomTags || []) {
    if (!tag.enabled) continue;
    const res = validateHtmlSnippet(
      tag.code,
      tag.placement === "head" ? "head" : "footer",
    );
    for (const err of res.errors) {
      errors.push(`Approved tag "${tag.name}": ${err}`);
    }
    for (const warn of res.warnings) {
      warnings.push(`Approved tag "${tag.name}": ${warn}`);
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function validateHtmlSnippet(
  code: string,
  slot: "head" | "footer",
): SnippetValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const trimmed = (code || "").trim();
  if (!trimmed) return { valid: true, errors, warnings };

  // Strip HTML comments before checking tags
  const stripped = trimmed.replace(/<!--[\s\S]*?-->/g, "");

  // Check balanced script/style/noscript tags
  const openScript = (stripped.match(/<script\b[^>]*>/gi) || []).length;
  const closeScript = (stripped.match(/<\/script>/gi) || []).length;
  if (openScript !== closeScript) {
    errors.push(
      `Unbalanced <script> tags detected (${openScript} opening vs ${closeScript} closing).`,
    );
  }

  const openStyle = (stripped.match(/<style\b[^>]*>/gi) || []).length;
  const closeStyle = (stripped.match(/<\/style>/gi) || []).length;
  if (openStyle !== closeStyle) {
    errors.push(
      `Unbalanced <style> tags detected (${openStyle} opening vs ${closeStyle} closing).`,
    );
  }

  const openNoscript = (stripped.match(/<noscript\b[^>]*>/gi) || []).length;
  const closeNoscript = (stripped.match(/<\/noscript>/gi) || []).length;
  if (openNoscript !== closeNoscript) {
    errors.push(
      `Unbalanced <noscript> tags detected (${openNoscript} opening vs ${closeNoscript} closing).`,
    );
  }

  // Check tag names (outside script/style bodies)
  const withoutBodies = stripped
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "<script></script>")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "<style></style>");

  const tagMatches = [...withoutBodies.matchAll(/<\/?([a-zA-Z0-9-]+)\b[^>]*>/g)];
  if (tagMatches.length === 0) {
    errors.push("Snippet must contain valid HTML tags (e.g., <meta>, <link>, <script>).");
  }

  for (const m of tagMatches) {
    const tagName = m[1].toLowerCase();
    if (slot === "head" && !ALLOWED_HEAD_TAGS.has(tagName)) {
      errors.push(
        `Tag <${tagName}> is not permitted inside <head>. Allowed: <meta>, <link>, <script>, <style>, <noscript>.`,
      );
    }
    if (!VOID_TAGS.has(tagName) && !m[0].startsWith("</") && !m[0].endsWith("/>")) {
      // Non-void tags checked above for script/style/noscript
    }
  }

  if (/\son[a-z]+\s*=/i.test(withoutBodies)) {
    warnings.push(
      "Inline event handler attribute (e.g. onload/onerror) detected. Verify this snippet comes from a trusted vendor.",
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

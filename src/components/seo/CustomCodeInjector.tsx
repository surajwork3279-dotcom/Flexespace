import { renderParsedHeadElements } from "./TrackingScripts";

export function CustomCodeInjector({
  customHead,
  customFooter,
  slot,
}: {
  customHead?: string;
  customFooter?: string;
  slot: "head" | "footer";
}) {
  if (slot === "head") {
    if (!customHead?.trim()) return null;
    // React 19 hoists <meta>, <link>, <script>, <style> cleanly into document <head>
    return <>{renderParsedHeadElements(customHead, "page-custom-head")}</>;
  }

  if (!customFooter?.trim()) return null;
  return (
    <div
      data-page-custom-footer="true"
      dangerouslySetInnerHTML={{ __html: customFooter }}
    />
  );
}

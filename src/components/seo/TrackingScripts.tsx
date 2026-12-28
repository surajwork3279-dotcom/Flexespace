import React from "react";
import type { TrackingSettings } from "@/lib/types";

interface ParsedTagElement {
  tag: "meta" | "link" | "script" | "style" | "noscript";
  attrs: Record<string, string>;
  innerHtml: string;
}

function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(attrString)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = value;
  }
  return attrs;
}

export function parseHeadSnippetToElements(snippet: string): ParsedTagElement[] {
  const trimmed = (snippet || "").trim();
  if (!trimmed) return [];
  const results: ParsedTagElement[] = [];

  // Match paired <script|style|noscript>...</...> OR void <meta|link ...>
  const tokenRegex =
    /<(script|style|noscript)\b([^>]*)>([\s\S]*?)<\/\1>|<(meta|link)\b([^>]*)\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(trimmed)) !== null) {
    if (match[1]) {
      results.push({
        tag: match[1].toLowerCase() as "script" | "style" | "noscript",
        attrs: parseAttributes(match[2] || ""),
        innerHtml: match[3] || "",
      });
    } else if (match[4]) {
      results.push({
        tag: match[4].toLowerCase() as "meta" | "link",
        attrs: parseAttributes(match[5] || ""),
        innerHtml: "",
      });
    }
  }
  return results;
}

export function renderParsedHeadElements(
  snippet: string,
  keyPrefix: string,
): React.ReactNode {
  const parsed = parseHeadSnippetToElements(snippet);
  if (parsed.length === 0) return null;

  return (
    <>
      {parsed.map((item, idx) => {
        const key = `${keyPrefix}-${idx}`;
        if (item.tag === "meta") {
          return <meta key={key} {...item.attrs} />;
        }
        if (item.tag === "link") {
          return <link key={key} {...item.attrs} />;
        }
        if (item.tag === "script") {
          const { async: asyncAttr, defer: deferAttr, ...rest } = item.attrs;
          return (
            <script
              key={key}
              {...rest}
              async={asyncAttr !== undefined}
              defer={deferAttr !== undefined}
              dangerouslySetInnerHTML={
                item.innerHtml ? { __html: item.innerHtml } : undefined
              }
            />
          );
        }
        if (item.tag === "style") {
          return (
            <style
              key={key}
              {...item.attrs}
              dangerouslySetInnerHTML={{ __html: item.innerHtml }}
            />
          );
        }
        return (
          <noscript
            key={key}
            dangerouslySetInnerHTML={{ __html: item.innerHtml }}
          />
        );
      })}
    </>
  );
}

export function TrackingHeadScripts({
  tracking,
  globalCustomHead,
}: {
  tracking: TrackingSettings;
  globalCustomHead?: string;
}) {
  const gtmId = tracking.gtmEnabled ? tracking.gtmContainerId.trim() : "";
  const ga4Id = tracking.ga4Enabled ? tracking.ga4MeasurementId.trim() : "";
  const adsId = tracking.googleAdsEnabled
    ? tracking.googleAdsConversionId.trim()
    : "";
  const pixelId = tracking.metaPixelEnabled ? tracking.metaPixelId.trim() : "";
  const gtagPrimary = ga4Id || adsId;

  const headCustomTags = (tracking.approvedCustomTags || []).filter(
    (t) => t.enabled && t.placement === "head",
  );

  return (
    <>
      {tracking.googleSiteVerification?.trim() && (
        <meta
          name="google-site-verification"
          content={tracking.googleSiteVerification.trim()}
        />
      )}
      {tracking.bingSiteVerification?.trim() && (
        <meta
          name="msvalidate.01"
          content={tracking.bingSiteVerification.trim()}
        />
      )}

      {gtmId && (
        <script
          id="flex-gtm-head"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`,
          }}
        />
      )}

      {gtagPrimary && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagPrimary)}`}
          />
          <script
            id="flex-gtag-config"
            dangerouslySetInnerHTML={{
              __html: [
                `window.dataLayer = window.dataLayer || [];`,
                `function gtag(){dataLayer.push(arguments);}`,
                `gtag('js', new Date());`,
                ga4Id ? `gtag('config', ${JSON.stringify(ga4Id)});` : "",
                adsId ? `gtag('config', ${JSON.stringify(adsId)});` : "",
              ]
                .filter(Boolean)
                .join("\n"),
            }}
          />
        </>
      )}

      {pixelId && (
        <script
          id="flex-meta-pixel"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', ${JSON.stringify(pixelId)});fbq('track', 'PageView');`,
          }}
        />
      )}

      {headCustomTags.map((tag) => (
        <React.Fragment key={tag.id}>
          {renderParsedHeadElements(tag.code, `approved-head-${tag.id}`)}
        </React.Fragment>
      ))}

      {globalCustomHead
        ? renderParsedHeadElements(globalCustomHead, "global-custom-head")
        : null}
    </>
  );
}

export function TrackingBodyStart({ tracking }: { tracking: TrackingSettings }) {
  const gtmId = tracking.gtmEnabled ? tracking.gtmContainerId.trim() : "";
  const pixelId = tracking.metaPixelEnabled ? tracking.metaPixelId.trim() : "";
  const bodyStartTags = (tracking.approvedCustomTags || []).filter(
    (t) => t.enabled && t.placement === "body_start",
  );

  if (!gtmId && !pixelId && bodyStartTags.length === 0) return null;

  return (
    <>
      {gtmId && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}
      {pixelId && (
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`}
          />
        </noscript>
      )}
      {bodyStartTags.map((tag) => (
        <div
          key={tag.id}
          data-approved-tag={tag.id}
          dangerouslySetInnerHTML={{ __html: tag.code }}
        />
      ))}
    </>
  );
}

export function TrackingBodyEnd({
  tracking,
  globalCustomFooter,
}: {
  tracking: TrackingSettings;
  globalCustomFooter?: string;
}) {
  const bodyEndTags = (tracking.approvedCustomTags || []).filter(
    (t) => t.enabled && t.placement === "body_end",
  );
  if (bodyEndTags.length === 0 && !globalCustomFooter?.trim()) return null;

  return (
    <>
      {bodyEndTags.map((tag) => (
        <div
          key={tag.id}
          data-approved-tag={tag.id}
          dangerouslySetInnerHTML={{ __html: tag.code }}
        />
      ))}
      {globalCustomFooter?.trim() && (
        <div
          data-global-custom-footer="true"
          dangerouslySetInnerHTML={{ __html: globalCustomFooter }}
        />
      )}
    </>
  );
}

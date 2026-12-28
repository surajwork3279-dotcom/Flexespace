import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

interface CachedRedirectEntry {
  targetUrl: string;
  statusCode: 301 | 302;
}

let cachedRedirects: Record<string, CachedRedirectEntry> = {};
let cachedDiscourageSearchEngines = false;
let cacheExpiresAt = 0;

const STATIC_EXT_REGEX =
  /\.(?:ico|png|jpg|jpeg|webp|gif|svg|avif|css|js|mjs|map|woff|woff2|ttf|otf|eot|pdf|txt|xml|json)$/i;

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "").toLowerCase();
}

async function getRoutingState(request: NextRequest): Promise<{
  redirects: Record<string, CachedRedirectEntry>;
  discourageSearchEngines: boolean;
}> {
  const now = Date.now();
  if (now < cacheExpiresAt) {
    return {
      redirects: cachedRedirects,
      discourageSearchEngines: cachedDiscourageSearchEngines,
    };
  }

  try {
    const url = new URL("/api/internal/redirects", request.nextUrl.origin);
    const res = await fetch(url, {
      headers: { "x-flex-internal": "1" },
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        redirects?: Record<string, CachedRedirectEntry>;
        discourageSearchEngines?: boolean;
      };
      cachedRedirects = data.redirects || {};
      cachedDiscourageSearchEngines = Boolean(data.discourageSearchEngines);
      // Short 1.5s TTL keeps performance fast while reflecting CMS edits almost immediately
      cacheExpiresAt = now + 1500;
    }
  } catch {
    // Fail open if internal lookup is momentarily unavailable during cold boot
  }

  return {
    redirects: cachedRedirects,
    discourageSearchEngines: cachedDiscourageSearchEngines,
  };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass Next internals, API endpoints, and internal loopback calls
  if (
    request.headers.get("x-flex-internal") === "1" ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    STATIC_EXT_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Forward request pathname/referrer/UA headers for Server Components (layout & not-found 404 logger)
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-flex-pathname", pathname);
  requestHeaders.set("x-flex-referrer", request.headers.get("referer") || "");
  requestHeaders.set("x-flex-ua", request.headers.get("user-agent") || "");

  // Never redirect /admin routes
  if (pathname.startsWith("/admin")) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Check active managed redirects & global noindex guard
  const normalized = normalizePath(pathname);
  const { redirects: map, discourageSearchEngines } =
    await getRoutingState(request);
  const match = map[normalized];

  if (match && match.targetUrl) {
    const destination = /^https?:\/\//i.test(match.targetUrl)
      ? match.targetUrl
      : new URL(match.targetUrl, request.nextUrl.origin);

    // Fire-and-forget hit increment
    try {
      const hitUrl = new URL("/api/internal/redirects", request.nextUrl.origin);
      void fetch(hitUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-flex-internal": "1",
        },
        body: JSON.stringify({ sourcePath: normalized }),
      }).catch(() => {});
    } catch {
      // Ignore hit tracking failure
    }

    const redirResponse = NextResponse.redirect(destination, match.statusCode);
    if (discourageSearchEngines) {
      redirResponse.headers.set(
        "X-Robots-Tag",
        "noindex, nofollow, noarchive, nosnippet",
      );
    }
    return redirResponse;
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  if (discourageSearchEngines) {
    response.headers.set(
      "X-Robots-Tag",
      "noindex, nofollow, noarchive, nosnippet",
    );
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

import { headers } from "next/headers";
import Link from "next/link";
import { recordNotFoundHit } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  try {
    const h = await headers();
    const pathname = h.get("x-flex-pathname") || "";
    const referrer = h.get("x-flex-referrer") || h.get("referer") || "";
    const userAgent = h.get("x-flex-ua") || h.get("user-agent") || "";
    if (pathname) {
      await recordNotFoundHit({ path: pathname, referrer, userAgent });
    }
  } catch {
    // Do not block rendering 404 page if DB logging fails
  }

  return (
    <main className="flex-1 bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-3xl mx-auto px-5 md:px-page-margin py-section-lg flex flex-col items-start gap-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-mono text-label-md">
          ERROR 404 · PAGE NOT FOUND
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
          We couldn&apos;t find the page you were looking for.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
          The URL may have moved or been retired. Explore our Gurugram coworking
          hubs, corporate coliving residences, or latest insights below.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Return Home</span>
          </Link>
          <Link
            href="/coworking"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Explore Coworking</span>
          </Link>
          <Link
            href="/coliving"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-5 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Explore Coliving</span>
          </Link>
          <Link
            href="/blogs"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-5 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Read Blog</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

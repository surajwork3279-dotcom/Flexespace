import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TopUtilityBar } from "@/components/TopUtilityBar";
import { getBlogs } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog — Flexespaces Journal | Coworking & Coliving Insights in Gurugram",
  description:
    "Guides, workplace benchmarks, and Gurugram commercial real estate insights covering flexible desks, turnkey managed offices, and corporate coliving.",
};

export default async function BlogIndexPage() {
  const posts = await getBlogs({ publishedOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="blog" />

      <main id="top" className="flex-1">
        {/* 1. Blog Hero Header */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
            <div className="lg:col-span-8 flex flex-col items-start gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                FLEXESPACES JOURNAL · WORKSPACE &amp; STAY INSIGHTS
              </span>
              <h1
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                data-design-text-token="display-lg"
              >
                Insights on <span className="text-primary">Coworking</span>,
                Managed Offices &amp;{" "}
                <span className="text-primary">Coliving</span>.
              </h1>
              <p
                className="font-body text-body-lg text-on-surface-variant text-pretty max-w-2xl"
                data-design-text-token="body-lg"
              >
                Practical playbooks for corporates, startups, SMEs, and HR
                leaders evaluating offices and team residences across Gurugram.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-gutter-sm">
              <div className="w-full bg-surface-container-low border border-outline rounded-lg p-gutter-lg grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    {posts.length}
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Published Articles
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-display text-headline-sm text-primary tabular-nums"
                    data-design-text-token="headline-sm"
                  >
                    3 Hubs
                  </span>
                  <span
                    className="font-body text-body-sm text-on-surface-variant"
                    data-design-text-token="body-sm"
                  >
                    Gurugram Coverage
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Blog Thumbnails Grid */}
        <section className="bg-surface-container-low border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <span
                className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                data-design-text-token="mono-sm"
              >
                SHOWING ALL {posts.length} ARTICLES
              </span>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span
                  className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-md py-gutter-xs font-mono text-mono-sm"
                  data-design-text-token="mono-sm"
                >
                  ALL TOPICS
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline text-on-surface-variant px-gutter-md py-gutter-xs font-mono text-mono-sm"
                  data-design-text-token="mono-sm"
                >
                  COWORKING
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline text-on-surface-variant px-gutter-md py-gutter-xs font-mono text-mono-sm"
                  data-design-text-token="mono-sm"
                >
                  COLIVING
                </span>
                <span
                  className="inline-flex items-center rounded-full bg-surface border border-outline text-on-surface-variant px-gutter-md py-gutter-xs font-mono text-mono-sm"
                  data-design-text-token="mono-sm"
                >
                  GURUGRAM HUBS
                </span>
              </div>
            </div>

            {posts.length === 0 ? (
              <div className="bg-surface border border-outline rounded-lg p-gutter-xl text-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  No published articles yet. Check back soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    data-component-id="card-action"
                    data-component-type="card"
                    data-component-variant="action"
                    className="bg-surface border border-outline rounded-lg overflow-hidden flex flex-col justify-between h-full"
                  >
                    <div>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="block overflow-hidden border-b border-outline"
                      >
                        <img
                          src={post.image || "/images/hero-coworking.jpg"}
                          alt={post.imageAlt || post.title}
                          className="w-full h-52 object-cover block"
                        />
                      </Link>

                      <div className="p-gutter-lg flex flex-col gap-gutter-md">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span
                            className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                            data-design-text-token="mono-sm"
                          >
                            {post.category}
                          </span>
                          <span
                            className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                            data-design-text-token="mono-sm"
                          >
                            {post.readTime}
                          </span>
                        </div>

                        <div className="flex flex-col gap-gutter-xs">
                          <h2
                            className="font-title text-title-lg text-on-surface text-balance"
                            data-design-text-token="title-lg"
                          >
                            <Link
                              href={`/blog/${post.slug}`}
                              className="hover:text-primary transition-colors duration-state-change"
                            >
                              {post.title}
                            </Link>
                          </h2>
                          <p
                            className="font-body text-body-sm text-on-surface-variant text-pretty"
                            data-design-text-token="body-sm"
                          >
                            {post.excerpt}
                          </p>
                        </div>
                      </div>
                    </div>

                    <footer className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-col">
                        <span
                          className="font-label text-label-md text-on-surface"
                          data-design-text-token="label-md"
                        >
                          {post.author}
                        </span>
                        <span
                          className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                          data-design-text-token="mono-sm"
                        >
                          {post.date}
                        </span>
                      </div>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-label text-label-md text-primary hover:text-primary-hover inline-flex items-center gap-gutter-xs transition-colors duration-state-change shrink-0"
                      >
                        <span data-design-text-token="label-md">Read More</span>
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          arrow_forward
                        </span>
                      </Link>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. Bottom CTA Band */}
        <section id="contact" className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span
                className="font-mono text-mono-sm text-primary"
                data-design-text-token="mono-sm"
              >
                TALK TO OUR ADVISORY DESK
              </span>
              <h2
                className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface text-balance"
                data-design-text-token="headline-md"
              >
                Planning Your Next Gurugram Office or Corporate Stay?
              </h2>
              <p
                className="font-body text-body-md text-on-surface-variant text-pretty"
                data-design-text-token="body-md"
              >
                Schedule a guided tour across Sector 32, Udyog Vihar, Sector 44,
                or Flexespaces Residences with zero obligation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <a
                href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
                target="_blank"
                rel="noopener noreferrer"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center rounded-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-12 transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="font-label text-label-lg"
                  data-design-text-token="label-lg"
                >
                  Request a Callback / Book a Tour
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer activePage="blog" />
    </div>
  );
}

import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Source_Code_Pro } from "next/font/google";
import { headers } from "next/headers";
import {
  TrackingBodyEnd,
  TrackingBodyStart,
  TrackingHeadScripts,
} from "@/components/seo/TrackingScripts";
import { SiteChrome } from "@/components/SiteChrome";
import { DEFAULT_SITE_URL } from "@/lib/db/cms-seed";
import { getAllSettings } from "@/lib/store";
import "./globals.css";

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-red-hat-text",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();
  const siteUrl = (settings.site_global.siteUrl || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
  const title = "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram";
  const description = settings.site_global.defaultMetaDescription;
  const ogImage = settings.site_global.defaultOgImage || "/images/hero-coworking.jpg";

  return {
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: "./",
    },
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "Flexespaces",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
    },
    ...(settings.site_global.discourageSearchEngines
      ? {
          robots: {
            index: false,
            follow: false,
            noarchive: true,
            nosnippet: true,
            googleBot: {
              index: false,
              follow: false,
              noarchive: true,
              nosnippet: true,
            },
          },
        }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, reqHeaders] = await Promise.all([
    getAllSettings(),
    headers(),
  ]);
  const pathname = reqHeaders.get("x-flex-pathname") || "";
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <html
      lang="en"
      className={`${redHatText.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <head>
        {settings.site_global.discourageSearchEngines && (
          <>
            <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
            <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />
          </>
        )}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        {!isAdminRoute && (
          <TrackingHeadScripts
            tracking={settings.tracking}
            globalCustomHead={settings.site_global.globalCustomHead}
          />
        )}
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col selection:bg-light-primary-container selection:text-light-on-primary-container">
        {!isAdminRoute && <TrackingBodyStart tracking={settings.tracking} />}
        <SiteChrome
          navigation={settings.navigation}
          siteGlobal={settings.site_global}
        >
          {children}
        </SiteChrome>
        {!isAdminRoute && (
          <TrackingBodyEnd
            tracking={settings.tracking}
            globalCustomFooter={settings.site_global.globalCustomFooter}
          />
        )}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Source_Code_Pro } from "next/font/google";
import { SiteChrome } from "@/components/SiteChrome";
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://flexespaces.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "./",
  },
  title: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
  description:
    "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence in Sushant Lok Phase I, Gurugram.",
  openGraph: {
    title: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
    description:
      "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence in Sushant Lok Phase I, Gurugram.",
    siteName: "Flexespaces",
    type: "website",
    images: ["/images/hero-coworking.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${redHatText.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col selection:bg-light-primary-container selection:text-light-on-primary-container">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}

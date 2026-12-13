import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Source_Code_Pro } from "next/font/google";
import { FloatingWhatsAppButton } from "@/components/FloatingWhatsAppButton";
import "./globals.css";

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
  weight: ["400", "500", "600"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://flexespace.vercel.app/"),
  title: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
  description:
    "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence for corporate teams and professionals.",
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
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface antialiased font-body">
        {children}
        <FloatingWhatsAppButton />
      </body>
    </html>
  );
}

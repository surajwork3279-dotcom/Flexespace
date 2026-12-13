"use client";

import { usePathname } from "next/navigation";
import { EcosystemBar } from "./EcosystemBar";
import { FloatingContactWidget } from "./FloatingContactWidget";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <EcosystemBar />
      <Header />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <FloatingContactWidget />
    </>
  );
}

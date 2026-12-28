"use client";

import { usePathname } from "next/navigation";
import { DEFAULT_NAVIGATION, DEFAULT_SITE_GLOBAL } from "@/lib/db/cms-seed";
import type { NavigationSettings, SiteGlobalSettings } from "@/lib/types";
import { EcosystemBar } from "./EcosystemBar";
import { FloatingContactWidget } from "./FloatingContactWidget";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function SiteChrome({
  children,
  navigation = DEFAULT_NAVIGATION,
  siteGlobal = DEFAULT_SITE_GLOBAL,
}: {
  children: React.ReactNode;
  navigation?: NavigationSettings;
  siteGlobal?: SiteGlobalSettings;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <EcosystemBar navigation={navigation} />
      <Header navigation={navigation} siteGlobal={siteGlobal} />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer navigation={navigation} siteGlobal={siteGlobal} />
      <FloatingContactWidget />
    </>
  );
}

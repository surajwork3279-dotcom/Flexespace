"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";

const CAL_LINK =
  process.env.NEXT_PUBLIC_CAL_LINK ||
  "suraj-sharma-15tmra/15-minute-workspace-coliving-call";
const CAL_NAMESPACE = "workspace-coliving-call";

const LIGHT_THEME_VARS: Record<string, string> = {
  "cal-brand": "#1D4ED8",
  "cal-brand-emphasis": "#0039B5",
  "cal-brand-text": "#FFFFFF",
  "cal-bg": "#FFFFFF",
  "cal-bg-emphasis": "#F8FAFC",
  "cal-border": "#E2E8F0",
  "cal-text": "#0B1C30",
  "cal-text-emphasis": "#0B1C30",
  "cal-text-muted": "#505F76",
};

export function CalBookingEmbed() {
  useEffect(() => {
    void (async () => {
      const cal = await getCalApi({ namespace: CAL_NAMESPACE });
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: true,
        layout: "month_view",
        cssVarsPerTheme: {
          light: LIGHT_THEME_VARS,
          dark: LIGHT_THEME_VARS,
        },
      });
    })();
  }, []);

  return (
    <div className="w-full rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden">
      <Cal
        namespace={CAL_NAMESPACE}
        calLink={CAL_LINK}
        style={{ width: "100%", height: "100%", overflow: "scroll" }}
        config={{
          layout: "month_view",
          theme: "light",
          useSlotsViewOnSmallScreen: "true",
        }}
      />
    </div>
  );
}

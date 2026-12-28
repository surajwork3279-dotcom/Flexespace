import React from "react";
import { DEFAULT_NAVIGATION } from "@/lib/db/cms-seed";
import type { NavigationSettings } from "@/lib/types";

export function EcosystemBar({
  navigation = DEFAULT_NAVIGATION,
}: {
  navigation?: NavigationSettings;
}) {
  const links = (navigation.ecosystemLinks || []).filter((l) => l.enabled);
  if (links.length === 0) return null;

  return (
    <div className="hidden md:block bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          {navigation.ecosystemLabel || "FLEXETTLE ECOSYSTEM:"}
        </span>
        {links.map((item, idx) => (
          <React.Fragment key={item.id}>
            {idx > 0 && (
              <span
                className="hidden sm:inline text-light-outline-variant"
                aria-hidden="true"
              >
                |
              </span>
            )}
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change ease-state-change"
            >
              <span>{item.label}</span>
              <span
                className="material-symbols-outlined text-[13px]"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

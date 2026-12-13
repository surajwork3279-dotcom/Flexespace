export function EcosystemBar() {
  return (
    <div className="bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            FLEXETTLE ECOSYSTEM:
          </span>
          <a
            href="https://flexettle.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change ease-state-change"
          >
            <span>Corporate Real Estate Advisory (Flexettle)</span>
            <span
              className="material-symbols-outlined text-[13px]"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
          <span
            className="hidden sm:inline text-light-outline-variant"
            aria-hidden="true"
          >
            |
          </span>
          <a
            href="https://flexewealth.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1 transition-colors duration-state-change ease-state-change"
          >
            <span>Portfolio Management (Flexewealth)</span>
            <span
              className="material-symbols-outlined text-[13px]"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
        </div>

        <a
          href="https://wa.me/919899557876?text=Hi%20there%2C%20I%20want%20to%20know%20about%20Flexespaces%20coworking%20%26%20coliving%20spaces%20in%20Gurugram!"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-label-sm font-semibold uppercase tracking-wider text-light-primary hover:text-light-primary-hover tabular-nums shrink-0 transition-colors duration-state-change ease-state-change"
        >
          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
            chat
          </span>
          <span>WHATSAPP: +91 98995 57876</span>
        </a>
      </div>
    </div>
  );
}

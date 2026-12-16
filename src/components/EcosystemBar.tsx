export function EcosystemBar() {
  return (
    <div className="hidden md:block bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          FLEXETTLE ECOSYSTEM:
        </span>
        <a
          href="https://flexettle.com/"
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
          href="https://flexewealth.com/"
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
    </div>
  );
}

export function TopUtilityBar() {
  return (
    <div className="bg-surface-container-low border-b border-outline">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <span
            className="font-mono text-mono-sm text-on-surface-variant"
            data-design-text-token="mono-sm"
          >
            FLEXETTLE ECOSYSTEM:
          </span>
          <a
            href="https://flexettle.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change inline-flex items-center gap-gutter-xs"
          >
            <span data-design-text-token="body-sm">
              Corporate Real Estate Advisory (Flexettle)
            </span>
            <span
              className="material-symbols-outlined text-body-sm"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
          <span
            className="text-outline-variant hidden sm:inline"
            aria-hidden="true"
          >
            |
          </span>
          <a
            href="https://flexewealth.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change inline-flex items-center gap-gutter-xs"
          >
            <span data-design-text-token="body-sm">
              Portfolio Management (Flexewealth)
            </span>
            <span
              className="material-symbols-outlined text-body-sm"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
        </div>
        <div className="hidden md:flex items-center gap-gutter-md">
          <a
            href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-mono-sm text-primary hover:text-primary-hover transition-colors duration-state-change tabular-nums inline-flex items-center gap-gutter-xs"
          >
            <span
              className="material-symbols-outlined text-body-sm"
              aria-hidden="true"
            >
              chat
            </span>
            <span data-design-text-token="mono-sm">
              WHATSAPP: +91 98995 57876
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

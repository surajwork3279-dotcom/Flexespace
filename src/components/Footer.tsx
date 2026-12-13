import Link from "next/link";

type ActivePage = "home" | "about" | "coworking" | "coliving" | "sector-44" | "blog";

interface FooterProps {
  activePage: ActivePage;
}

export function Footer({ activePage }: FooterProps) {
  const isSector44 = activePage === "sector-44";

  return (
    <footer className="bg-surface text-on-surface">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-section-md grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl border-b border-outline">
        {/* Associate With Us */}
        <div className="flex flex-col gap-gutter-md">
          <h4
            className="font-label text-label-md text-on-surface uppercase"
            data-design-text-token="label-md"
          >
            Associate With Us
          </h4>
          <ul className="flex flex-col gap-gutter-sm">
            <li>
              <a
                href="#contact"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                {isSector44
                  ? "Partner With Us (Landlords & Owners)"
                  : "Partner With Us (Landlords & Property Owners)"}
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Channel Partners &amp; Brokers
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Enterprise &amp; Bulk Inquiries
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Careers
              </a>
            </li>
          </ul>
        </div>

        {/* Relevant Links */}
        <div className="flex flex-col gap-gutter-md">
          <h4
            className="font-label text-label-md text-on-surface uppercase"
            data-design-text-token="label-md"
          >
            Relevant Links
          </h4>
          {isSector44 ? (
            <ul className="flex flex-col gap-gutter-sm">
              <li>
                <Link
                  href="/"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/#why-us"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Coworking &amp; Coliving
                </Link>
              </li>
              <li>
                <Link
                  href="/coworking"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Gurugram Locations
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Blog
                </Link>
              </li>
              <li>
                <a
                  href="#contact"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          ) : (
            <ul className="flex flex-col gap-gutter-sm">
              <li>
                <Link
                  href="/"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className={
                    activePage === "about"
                      ? "font-body text-body-sm text-primary transition-colors duration-state-change"
                      : "font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  }
                  data-design-text-token="body-sm"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/coworking"
                  className={
                    activePage === "coworking"
                      ? "font-body text-body-sm text-primary transition-colors duration-state-change"
                      : "font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  }
                  data-design-text-token="body-sm"
                >
                  Coworking (Sector 32 &amp; Udyog Vihar)
                </Link>
              </li>
              <li>
                <Link
                  href="/coliving"
                  className={
                    activePage === "coliving"
                      ? "font-body text-body-sm text-primary transition-colors duration-state-change"
                      : "font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  }
                  data-design-text-token="body-sm"
                >
                  Coliving
                </Link>
              </li>
              <li>
                <Link
                  href={activePage === "home" ? "#testimonials" : "/#testimonials"}
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Media Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className={
                    activePage === "blog"
                      ? "font-body text-body-sm text-primary transition-colors duration-state-change"
                      : "font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  }
                  data-design-text-token="body-sm"
                >
                  Blog
                </Link>
              </li>
              <li>
                <a
                  href="#contact"
                  className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                  data-design-text-token="body-sm"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          )}
        </div>

        {/* Other Verticals */}
        <div className="flex flex-col gap-gutter-md">
          <h4
            className="font-label text-label-md text-on-surface uppercase"
            data-design-text-token="label-md"
          >
            Other Verticals
          </h4>
          <ul className="flex flex-col gap-gutter-sm">
            <li>
              <a
                href="https://flexettle.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Corporate Real Estate Advisory — Flexettle
              </a>
            </li>
            <li>
              <a
                href="https://flexewealth.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
                data-design-text-token="body-sm"
              >
                Portfolio Management — Flexewealth
              </a>
            </li>
          </ul>
          <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
            <a
              href="https://www.linkedin.com/company/flexettle"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
              data-design-text-token="label-md"
            >
              LinkedIn
            </a>
            <a
              href="https://www.facebook.com/flexettle"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
              data-design-text-token="label-md"
            >
              Facebook
            </a>
            <a
              href="https://www.instagram.com/flexettle"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
              data-design-text-token="label-md"
            >
              Instagram
            </a>
            <a
              href="https://www.twitter.com/flexettle"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
              data-design-text-token="label-md"
            >
              X
            </a>
          </div>
        </div>

        {/* Office Addresses & Direct Contact */}
        <div className="flex flex-col gap-gutter-md">
          <h4
            className="font-label text-label-md text-on-surface uppercase"
            data-design-text-token="label-md"
          >
            Office Addresses &amp; Contact
          </h4>
          <div className="flex flex-col gap-gutter-sm">
            <p
              className="font-body text-body-sm text-on-surface-variant"
              data-design-text-token="body-sm"
            >
              <strong className="font-semibold text-on-surface">
                Corporate Office:
              </strong>{" "}
              1st Floor, Plot No 44, Sector 44, near HUDA City Centre, Gurgaon,
              HARYANA, INDIA 122003
            </p>
            <p
              className="font-body text-body-sm text-on-surface-variant"
              data-design-text-token="body-sm"
            >
              <strong className="font-semibold text-on-surface">
                Registered Office:
              </strong>{" "}
              505, 5th Floor, Eros City Square, Sector 49, Rosewood City,
              Gurgaon, HARYANA, INDIA 122018
            </p>
            <a
              href="https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-mono-sm text-primary hover:text-primary-hover tabular-nums"
              data-design-text-token="mono-sm"
            >
              WhatsApp: +91 98995 57876
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <span
          className="font-body text-body-sm text-on-surface-variant"
          data-design-text-token="body-sm"
        >
          © 2026 Flexespaces. All rights reserved.
        </span>
        <div className="flex items-center gap-gutter-lg">
          <a
            href="#privacy"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            data-design-text-token="body-sm"
          >
            Privacy Policy
          </a>
          <a
            href="#terms"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            data-design-text-token="body-sm"
          >
            Terms &amp; Conditions
          </a>
        </div>
      </div>
    </footer>
  );
}

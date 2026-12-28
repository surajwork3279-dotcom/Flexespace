import type {
  BlogTaxonomyItem,
  CmsPage,
  FaqItem,
  NavigationSettings,
  PageSchemaEntity,
  RedirectRule,
  RobotsTxtSettings,
  SeoMetadata,
  SiteGlobalSettings,
  TestimonialItem,
  TrackingSettings,
} from "@/lib/types";

export const DEFAULT_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://flexespaces.com"
).replace(/\/+$/, "");

export function createDefaultSeo(
  partial: Partial<SeoMetadata> & {
    metaTitle: string;
    metaDescription: string;
    path?: string;
  },
): SeoMetadata {
  const path = partial.path || "/";
  const canonical =
    path === "/" ? `${DEFAULT_SITE_URL}/` : `${DEFAULT_SITE_URL}${path}`;
  return {
    metaTitle: partial.metaTitle,
    metaDescription: partial.metaDescription,
    canonicalUrl: partial.canonicalUrl ?? canonical,
    autoCanonical: partial.autoCanonical ?? true,
    robots: partial.robots ?? {
      index: true,
      follow: true,
      noarchive: false,
      nosnippet: false,
      maxImagePreview: "large",
    },
    ogTitle: partial.ogTitle ?? partial.metaTitle,
    ogDescription: partial.ogDescription ?? partial.metaDescription,
    ogImage: partial.ogImage ?? "/images/hero-coworking.jpg",
    ogImageAlt: partial.ogImageAlt ?? partial.metaTitle,
    ogUrl: partial.ogUrl ?? canonical,
    ogType: partial.ogType ?? "website",
    twitterCard: partial.twitterCard ?? "summary_large_image",
    twitterTitle: partial.twitterTitle ?? partial.metaTitle,
    twitterDescription: partial.twitterDescription ?? partial.metaDescription,
    twitterImage:
      partial.twitterImage ?? partial.ogImage ?? "/images/hero-coworking.jpg",
  };
}

export const DEFAULT_SITE_GLOBAL: SiteGlobalSettings = {
  brandName: "FLEXESPACES",
  brandSubtitle: "COWORKING & COLIVING",
  siteUrl: DEFAULT_SITE_URL,
  defaultMetaTitleSuffix: " — Flexespaces",
  defaultMetaDescription:
    "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence in Sushant Lok Phase I, Gurugram.",
  defaultOgImage: "/images/hero-coworking.jpg",
  corporateOfficeAddress:
    "1st Floor, Plot No 44, Sector 44, near HUDA City Centre, Gurugram, Haryana, India 122003",
  registeredOfficeAddress:
    "505, 5th Floor, Eros City Square, Sector 49, Rosewood City, Gurugram, Haryana, India 122018",
  whatsappTargetNumber: "919899557876",
  whatsappDefaultMessage:
    "Hi there, I want to know about Flexespaces coworking & coliving spaces in Gurugram!",
  copyrightText:
    "© 2026 Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd). All rights reserved.",
  socialLinks: [
    {
      id: "social-linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/company/flexettle",
      enabled: true,
    },
    {
      id: "social-facebook",
      label: "Facebook",
      url: "https://www.facebook.com/flexettle",
      enabled: true,
    },
    {
      id: "social-instagram",
      label: "Instagram",
      url: "https://www.instagram.com/flexettle",
      enabled: true,
    },
  ],
  discourageSearchEngines: false,
  allowSeoManagerCustomCode: false,
  globalCustomHead: "",
  globalCustomFooter: "",
};

export const DEFAULT_NAVIGATION: NavigationSettings = {
  ecosystemLabel: "FLEXETTLE ECOSYSTEM:",
  ecosystemLinks: [
    {
      id: "eco-flexettle",
      label: "Corporate Real Estate Advisory (Flexettle)",
      href: "https://flexettle.com/",
      enabled: true,
    },
    {
      id: "eco-flexewealth",
      label: "Portfolio Management (Flexewealth)",
      href: "https://flexewealth.com/",
      enabled: true,
    },
  ],
  headerLinks: [
    { id: "nav-home", label: "Home", href: "/", kind: "link", enabled: true },
    {
      id: "nav-offerings",
      label: "Offerings",
      href: "/coworking",
      kind: "offerings_dropdown",
      enabled: true,
    },
    {
      id: "nav-gallery",
      label: "Media Gallery",
      href: "/#testimonials",
      kind: "link",
      enabled: true,
    },
    {
      id: "nav-blog",
      label: "Blog",
      href: "/blogs",
      kind: "link",
      enabled: true,
    },
    {
      id: "nav-about",
      label: "About Us",
      href: "/about",
      kind: "link",
      enabled: true,
    },
  ],
  headerCtaLabel: "Contact Us",
  headerCtaHref: "/#contact",
  footerAssociateLinks: [
    {
      id: "fa-partner",
      label: "Partner With Us (Landlords & Property Owners)",
      href: "#partner",
      action: "modal_partner",
      enabled: true,
    },
    {
      id: "fa-channel",
      label: "Channel Partners & Brokers",
      href: "/#contact",
      action: "link",
      enabled: true,
    },
    {
      id: "fa-enterprise",
      label: "Enterprise & Bulk Inquiries",
      href: "/#contact",
      action: "link",
      enabled: true,
    },
    {
      id: "fa-careers",
      label: "Careers",
      href: "#careers",
      action: "modal_careers",
      enabled: true,
    },
  ],
  footerRelevantLinks: [
    { id: "fr-home", label: "Home", href: "/", enabled: true },
    {
      id: "fr-coworking",
      label: "Coworking (Sector 32 & Udyog Vihar)",
      href: "/coworking",
      enabled: true,
    },
    { id: "fr-coliving", label: "Coliving", href: "/coliving", enabled: true },
    {
      id: "fr-gallery",
      label: "Media Gallery",
      href: "/#testimonials",
      enabled: true,
    },
    { id: "fr-blog", label: "Blog", href: "/blogs", enabled: true },
    { id: "fr-about", label: "About Us", href: "/about", enabled: true },
    { id: "fr-contact", label: "Contact Us", href: "/#contact", enabled: true },
  ],
  footerVerticalLinks: [
    {
      id: "fv-flexettle",
      label: "Corporate Real Estate Advisory — Flexettle",
      href: "https://flexettle.com/",
      external: true,
      enabled: true,
    },
    {
      id: "fv-flexewealth",
      label: "Portfolio Management — Flexewealth",
      href: "https://flexewealth.com/",
      external: true,
      enabled: true,
    },
  ],
};

export const DEFAULT_ROBOTS_TXT: RobotsTxtSettings = {
  mode: "structured",
  rules: [
    {
      userAgent: "*",
      allow: ["/"],
      disallow: ["/admin", "/admin/", "/api/"],
      enabled: true,
    },
    ...[
      "GPTBot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "Googlebot",
      "Google-Extended",
      "ClaudeBot",
      "anthropic-ai",
      "PerplexityBot",
      "Bingbot",
    ].map((userAgent) => ({
      userAgent,
      allow: ["/"],
      disallow: ["/admin", "/admin/", "/api/"],
      enabled: true,
    })),
  ],
  customRawText: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${DEFAULT_SITE_URL}/sitemap.xml`,
  includeSitemap: true,
};

export const DEFAULT_TRACKING: TrackingSettings = {
  gtmContainerId: "",
  gtmEnabled: false,
  ga4MeasurementId: "",
  ga4Enabled: false,
  googleAdsConversionId: "",
  googleAdsConversionLabel: "",
  googleAdsEnabled: false,
  metaPixelId: "",
  metaPixelEnabled: false,
  googleSiteVerification: "",
  bingSiteVerification: "",
  approvedCustomTags: [],
};

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "testi-1",
    tag: "UDYOG VIHAR · 3,000 SQ. FT.",
    quote:
      "“We moved our 45-person consulting team into Udyog Vihar within 72 hours. Dual-ISP fiber, biometric access, and client-ready boardrooms worked out of the box.”",
    author: "Raghavendra Nair",
    role: "VP Operations, North India Advisory",
  },
  {
    id: "testi-2",
    tag: "SECTOR 32 · 26 SEATS",
    quote:
      "“After our Series A, we needed to scale from 8 flex desks to a 26-seat cabin without locking cash into interiors. Flexespaces Sector 32 expanded our space in one week.”",
    author: "Ananya Deshmukh",
    role: "Co-Founder, FinStack Labs",
  },
  {
    id: "testi-3",
    tag: "COLIVING · PRIVATE FLOOR",
    quote:
      "“Booking a 12-room Private Floor at Flexespaces Residences gave our relocating onboarding batch hotel-grade comfort with a single corporate invoice.”",
    author: "Vikramaditya Mehta",
    role: "Managing Director, Aurelia Supply Chain",
  },
  {
    id: "testi-4",
    tag: "SECTOR 32 · 40 SEATS",
    quote:
      "“Being minutes from Rajiv Chowk, NH-48, and HUDA City Centre Metro made daily commutes effortless for our advisory partners, and the 16-seater AV boardroom is always client-ready.”",
    author: "Meenakshi Kulkarni",
    role: "Partner, Meridian Strategy Group",
  },
  {
    id: "testi-5",
    tag: "COLIVING · GUEST HOUSE",
    quote:
      "“Our visiting leadership team stayed at a Flexespaces Corporate Guest House for six weeks—zero brokerage, dedicated caretaker staff, and spotless daily housekeeping.”",
    author: "Siddharth Malhotra",
    role: "Head of Workplace, Kestrel Global",
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question:
      "Q1: How is Flexespaces different from a traditional commercial office lease in Gurugram?",
    answer:
      "Traditional bare-shell leases lock capital into 6-month security deposits, interior fit-outs, IT cabling, and multi-year lock-ins. Flexespaces delivers 100% move-in ready desks, acoustic private cabins, and 2,000–4,000 sq. ft. custom managed floors with zero CapEx, dual-ISP fiber, 100% power backup, and one predictable GST invoice.",
  },
  {
    id: "faq-2",
    question:
      "Q2: What workspace formats and team sizes do you support across Sector 32 and Udyog Vihar?",
    answer:
      "We accommodate everything from 2–20 Flexible Desks for agile startups and MSMEs, to enclosed 4–250+ seat Private Cabins for scaling SMEs and departments, up to full 2,000–4,000 sq. ft. Dedicated Managed Offices tailored for enterprise headquarters.",
  },
  {
    id: "faq-3",
    question:
      "Q3: Are Flexespaces Residences located in the same building as your coworking spaces?",
    answer:
      "No. Flexespaces Residences is a completely separate, quiet residential property in Sushant Lok Phase I (near IFFCO Chowk Metro Station & Sector 44), giving visiting founders, relocating cohorts, and MNC leadership peaceful residential comfort minutes from our commercial hubs.",
  },
  {
    id: "faq-4",
    question:
      "Q4: What is included in the monthly pricing and how does GST billing work?",
    answer:
      "Every coworking seat and coliving stay bundles high-speed fiber Wi-Fi, 100% DG power backup, HVAC, biometric security, daily housekeeping, and front-desk/caretaker support into a single consolidated GST-compliant monthly corporate invoice—eliminating fragmented vendor or hotel bills.",
  },
  {
    id: "faq-5",
    question:
      "Q5: How quickly can our team move into a private cabin, managed office, or corporate coliving floor?",
    answer:
      "Plug-and-play desks, existing private cabins, and furnished Flex Rooms or Private Floors can be activated within 24 to 72 hours after agreement sign-off. Custom-branded 2,000–4,000 sq. ft. managed floor layouts are tailored rapidly to match your expansion timeline.",
  },
];

function buildOrgSchema(): PageSchemaEntity {
  return {
    id: "schema-org-home",
    label: "Flexespaces Organization",
    schemaType: "Organization",
    enabled: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${DEFAULT_SITE_URL}/#organization`,
        name: "Flexespaces",
        legalName: "Gangaur Realtech and Relocations Pvt Ltd",
        url: `${DEFAULT_SITE_URL}/`,
        logo: `${DEFAULT_SITE_URL}/icon.svg`,
        sameAs: [
          "https://www.linkedin.com/company/flexettle",
          "https://www.facebook.com/flexettle",
          "https://www.instagram.com/flexettle",
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: "1st Floor, Plot No 44, Sector 44, near HUDA City Centre",
          addressLocality: "Gurugram",
          addressRegion: "Haryana",
          postalCode: "122003",
          addressCountry: "IN",
        },
      },
      null,
      2,
    ),
  };
}

function buildWebSiteSchema(): PageSchemaEntity {
  return {
    id: "schema-website-home",
    label: "Flexespaces WebSite",
    schemaType: "WebSite",
    enabled: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${DEFAULT_SITE_URL}/#website`,
        name: "Flexespaces",
        url: `${DEFAULT_SITE_URL}/`,
        publisher: { "@id": `${DEFAULT_SITE_URL}/#organization` },
      },
      null,
      2,
    ),
  };
}

function buildBreadcrumbSchema(
  id: string,
  items: Array<{ name: string; path: string }>,
): PageSchemaEntity {
  return {
    id,
    label: "BreadcrumbList",
    schemaType: "BreadcrumbList",
    enabled: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item:
            item.path === "/"
              ? `${DEFAULT_SITE_URL}/`
              : `${DEFAULT_SITE_URL}${item.path}`,
        })),
      },
      null,
      2,
    ),
  };
}

const NOW_ISO = new Date().toISOString();

export const INITIAL_CMS_PAGES: CmsPage[] = [
  {
    id: "page-home",
    slug: "/",
    parentId: null,
    title: "Home",
    pageType: "system",
    status: "published",
    sortOrder: 0,
    content: {
      h1: "Smart Coworking & Curated Coliving in Gurugram.",
      subtitle:
        "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence for corporate teams and professionals in Gurugram.",
      heroEyebrow: "Gurugram · Sector 32, Udyog Vihar & Coliving",
      heroImage: "/images/hero-coworking.jpg",
      heroImageAlt:
        "Flexespaces sunlit enterprise coworking floor in Gurugram with glass private cabins and collaborative workstations",
      heroImageCaption: "Flexespaces Gurugram — Coworking & Managed Offices",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Flexespaces — Smart Coworking & Coliving Spaces in Gurugram",
      metaDescription:
        "Two distinct ecosystems under one trusted roof—plug-and-play Coworking across Sector 32 & Udyog Vihar, and a dedicated Coliving residence in Sushant Lok Phase I, Gurugram.",
      path: "/",
      ogImage: "/images/hero-coworking.jpg",
    }),
    schemas: [buildOrgSchema(), buildWebSiteSchema()],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 1.0,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-coworking",
    slug: "/coworking",
    parentId: null,
    title: "Coworking Spaces in Gurugram",
    pageType: "system",
    status: "published",
    sortOrder: 1,
    content: {
      h1: "What Coworking Means at Flexespaces.",
      subtitle:
        "Backed by the Flexettle real estate ecosystem, our coworking hubs eliminate fit-out CapEx and rigid leases—giving startups, MSMEs, SMEs, and corporates move-in ready desks, private cabins, and managed offices from Day 1.",
      heroEyebrow: "Coworking Pillar · Sector 32 & Udyog Vihar, Gurugram",
      heroImage: "/images/sector44-main.jpg",
      heroImageAlt: "Flexespaces coworking hubs across Sector 32 and Udyog Vihar Gurugram",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Flexespaces — Coworking Spaces in Gurugram",
      metaDescription:
        "Backed by the Flexettle real estate ecosystem, our coworking hubs in Sector 32 & Udyog Vihar eliminate fit-out CapEx and rigid leases—giving startups, MSMEs, SMEs, and corporates move-in ready desks, private cabins, and managed offices from Day 1.",
      path: "/coworking",
      ogImage: "/images/sector44-main.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-coworking", [
        { name: "Home", path: "/" },
        { name: "Coworking", path: "/coworking" },
      ]),
      {
        id: "schema-service-coworking",
        label: "Coworking & Managed Offices Service",
        schemaType: "Service",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Coworking & Managed Offices in Gurugram",
            serviceType: "Coworking Space & Managed Office Space",
            provider: {
              "@type": "Organization",
              name: "Flexespaces",
              url: `${DEFAULT_SITE_URL}/`,
            },
            areaServed: "Gurugram, Haryana, India",
            description:
              "Move-in ready flexible desks, acoustic private cabins, and 2,000–4,000 sq. ft. custom managed office floors in Sector 32 and Udyog Vihar, Gurugram.",
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.9,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-sector-32",
    slug: "/coworking/sector-32",
    parentId: "page-coworking",
    title: "Flexespaces — Sector 32",
    pageType: "property",
    status: "published",
    sortOrder: 2,
    content: {
      h1: "Flexespaces — Sector 32",
      subtitle: "Enterprise-ready coworking near HUDA City Centre Metro",
      heroImage: "/images/sector44-main.jpg",
      heroImageAlt:
        "Flexespaces Sector 32 main executive coworking floor and workstations",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle:
        "Flexespaces — Sector 32 | Gurugram Coworking & Managed Offices",
      metaDescription:
        "Situated in the heart of Gurugram's prime institutional and corporate hub, Flexespaces Sector 32 offers a sleek, enterprise-ready workspace just minutes from the Yellow Line Metro and NH-48.",
      path: "/coworking/sector-32",
      ogImage: "/images/sector44-main.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-sector32", [
        { name: "Home", path: "/" },
        { name: "Coworking", path: "/coworking" },
        { name: "Flexespaces — Sector 32", path: "/coworking/sector-32" },
      ]),
      {
        id: "schema-lb-sector32",
        label: "Sector 32 LocalBusiness",
        schemaType: "LocalBusiness",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Flexespaces — Sector 32",
            url: `${DEFAULT_SITE_URL}/coworking/sector-32`,
            image: `${DEFAULT_SITE_URL}/images/sector44-main.jpg`,
            priceRange: "₹5,500–₹6,500 / seat / month",
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "Institutional Area, Sector 32, Near Rajiv Chowk & NH-48",
              addressLocality: "Gurugram",
              addressRegion: "Haryana",
              postalCode: "122001",
              addressCountry: "IN",
            },
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.9,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-udyog-vihar",
    slug: "/coworking/udyog-vihar",
    parentId: "page-coworking",
    title: "Flexespaces — Udyog Vihar, Gurugram",
    pageType: "property",
    status: "published",
    sortOrder: 3,
    content: {
      h1: "Flexespaces — Udyog Vihar, Gurugram",
      subtitle:
        "Corporate coworking and turnkey managed office floors near Cyber City",
      heroImage: "/images/hub-udyog-vihar.jpg",
      heroImageAlt:
        "Flexespaces Udyog Vihar corporate coworking reception and executive floor",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle:
        "Flexespaces — Udyog Vihar, Gurugram | Corporate Coworking & Managed Offices",
      metaDescription:
        "Positioned in Gurugram's prime enterprise district just minutes from Cyber City and the Delhi border, Flexespaces Udyog Vihar offers private cabins and 2,000–4,000 sq. ft. managed office floors.",
      path: "/coworking/udyog-vihar",
      ogImage: "/images/hub-udyog-vihar.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-uv", [
        { name: "Home", path: "/" },
        { name: "Coworking", path: "/coworking" },
        { name: "Flexespaces — Udyog Vihar", path: "/coworking/udyog-vihar" },
      ]),
      {
        id: "schema-lb-uv",
        label: "Udyog Vihar LocalBusiness",
        schemaType: "LocalBusiness",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Flexespaces — Udyog Vihar, Gurugram",
            url: `${DEFAULT_SITE_URL}/coworking/udyog-vihar`,
            image: `${DEFAULT_SITE_URL}/images/hub-udyog-vihar.jpg`,
            priceRange: "₹6,000 / seat / month",
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "Phase IV, Udyog Vihar, Near DLF Cyber City & NH-48",
              addressLocality: "Gurugram",
              addressRegion: "Haryana",
              postalCode: "122015",
              addressCountry: "IN",
            },
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.9,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-coliving",
    slug: "/coliving",
    parentId: null,
    title: "Corporate Coliving & Guest Houses",
    pageType: "system",
    status: "published",
    sortOrder: 4,
    content: {
      h1: "Dedicated Corporate Coliving & Guest Houses.",
      subtitle:
        "A separate, calm residential property in Sushant Lok Phase I designed exclusively for visiting founders, relocating teams, onboarding batches, and MNC leadership—starting at ₹1,05,000/month.",
      heroEyebrow: "Coliving Pillar · Separate Residential Enclave, Gurugram",
      heroImage: "/images/coliving-residence.jpg",
      heroImageAlt:
        "Flexespaces Residences corporate coliving suite in Sushant Lok Phase I Gurugram",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Flexespaces — Corporate Coliving & Guest Houses in Gurugram",
      metaDescription:
        "Dedicated corporate coliving suites, private floors (3–30 rooms), and full-building guest houses in Sushant Lok Phase I, Gurugram with single GST monthly billing.",
      path: "/coliving",
      ogImage: "/images/coliving-residence.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-coliving", [
        { name: "Home", path: "/" },
        { name: "Coliving", path: "/coliving" },
      ]),
      {
        id: "schema-service-coliving",
        label: "Corporate Coliving Service",
        schemaType: "Service",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Corporate Coliving & Executive Guest Houses in Gurugram",
            serviceType: "Corporate Accommodation & Coliving",
            provider: {
              "@type": "Organization",
              name: "Flexespaces",
              url: `${DEFAULT_SITE_URL}/`,
            },
            areaServed: "Gurugram, Haryana, India",
            description:
              "Furnished corporate Flex Rooms, keycard-secured Private Floors, and standalone Corporate Guest Houses in Sushant Lok Phase I, Gurugram.",
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.9,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-residences",
    slug: "/coliving/sushant-lok-phase1",
    parentId: "page-coliving",
    title: "Flexespaces Residences — Gurugram",
    pageType: "property",
    status: "published",
    sortOrder: 5,
    content: {
      h1: "Flexespaces Residences — Gurugram",
      subtitle:
        "Dedicated corporate coliving suites, private floors & guest houses",
      heroImage: "/images/coliving-residence.jpg",
      heroImageAlt:
        "Flexespaces Residences executive coliving room in Block C Sushant Lok Phase I",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle:
        "Flexespaces Residences — Sushant Lok Phase I, Gurugram | Corporate Coliving",
      metaDescription:
        "Dedicated corporate coliving suites, private floors & guest houses in Block C, Sushant Lok Phase I near IFFCO Chowk Metro Station & Sector 44, Gurugram.",
      path: "/coliving/sushant-lok-phase1",
      ogImage: "/images/coliving-residence.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-residences", [
        { name: "Home", path: "/" },
        { name: "Coliving", path: "/coliving" },
        {
          name: "Flexespaces Residences — Sushant Lok Phase I",
          path: "/coliving/sushant-lok-phase1",
        },
      ]),
      {
        id: "schema-lb-residences",
        label: "Residences LocalBusiness",
        schemaType: "LocalBusiness",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Flexespaces Residences — Gurugram",
            url: `${DEFAULT_SITE_URL}/coliving/sushant-lok-phase1`,
            image: `${DEFAULT_SITE_URL}/images/coliving-residence.jpg`,
            priceRange: "₹1,05,000 / room / month",
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "Block C, Sushant Lok Phase I, Near IFFCO Chowk Metro Station & Sector 44",
              addressLocality: "Gurugram",
              addressRegion: "Haryana",
              postalCode: "122002",
              addressCountry: "IN",
            },
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.9,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-blogs",
    slug: "/blogs",
    parentId: null,
    title: "Flexespaces Journal (Blog)",
    pageType: "system",
    status: "published",
    sortOrder: 6,
    content: {
      h1: "Insights on Coworking, Managed Offices & Coliving.",
      subtitle:
        "Practical playbooks for corporates, startups, SMEs, and HR leaders evaluating offices and team residences across Gurugram.",
      heroEyebrow: "Flexespaces Journal · Workspace & Stay Insights",
      heroImage: "/images/hero-coworking.jpg",
      heroImageAlt: "Flexespaces Journal editorial insights banner",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle:
        "Blog — Flexespaces Journal | Coworking & Coliving Insights in Gurugram",
      metaDescription:
        "Guides, workplace benchmarks, and Gurugram commercial real estate insights covering flexible desks, turnkey managed offices, and corporate coliving.",
      path: "/blogs",
      ogImage: "/images/hero-coworking.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-blogs", [
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blogs" },
      ]),
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.8,
    sitemapChangefreq: "weekly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-about",
    slug: "/about",
    parentId: null,
    title: "About Us & Founder's Note",
    pageType: "system",
    status: "published",
    sortOrder: 7,
    content: {
      h1: "About Flexespaces & Our Founder's Vision",
      subtitle:
        "Meet Suraj Sharma, Founder & Managing Director of Flexespaces, explore our vision and mission, and discover the Flexettle ecosystem.",
      heroImage: "/images/founder-portrait.jpg",
      heroImageAlt:
        "Suraj Sharma, Founder & Managing Director of Flexespaces in Gurugram",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Flexespaces — About Us & Founder's Note",
      metaDescription:
        "Meet Suraj Sharma, Founder & Managing Director of Flexespaces, explore our vision and mission, discover our Corporate Real Estate Advisory (Flexettle) and Portfolio Management (Flexewealth) verticals, and book a 15-minute morning video call.",
      path: "/about",
      ogImage: "/images/founder-portrait.jpg",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-about", [
        { name: "Home", path: "/" },
        { name: "About Us", path: "/about" },
      ]),
      {
        id: "schema-webpage-about",
        label: "About WebPage",
        schemaType: "WebPage",
        enabled: true,
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "About Flexespaces",
            url: `${DEFAULT_SITE_URL}/about`,
            description:
              "About Flexespaces, Founder Suraj Sharma, vision, mission, and sister verticals Flexettle and Flexewealth.",
          },
          null,
          2,
        ),
      },
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.8,
    sitemapChangefreq: "monthly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-privacy",
    slug: "/privacy-policy",
    parentId: null,
    title: "Privacy Policy",
    pageType: "system",
    status: "published",
    sortOrder: 8,
    content: {
      h1: "Privacy Policy",
      subtitle:
        "This Privacy Policy explains how Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd) handles information shared through our website, tour requests, and corporate enquiries.",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Privacy Policy — Flexespaces",
      metaDescription:
        "How Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd) collects, uses, and protects your business and contact information.",
      path: "/privacy-policy",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-privacy", [
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy-policy" },
      ]),
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.3,
    sitemapChangefreq: "yearly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "page-terms",
    slug: "/terms-and-conditions",
    parentId: null,
    title: "Terms & Conditions",
    pageType: "system",
    status: "published",
    sortOrder: 9,
    content: {
      h1: "Terms & Conditions",
      subtitle:
        "Please review the terms governing access to the Flexespaces website, tour scheduling, and indicative coworking and coliving offerings in Gurugram.",
      renderMode: "flagship",
      sections: [],
    },
    seo: createDefaultSeo({
      metaTitle: "Terms & Conditions — Flexespaces",
      metaDescription:
        "Website terms of use, workspace and coliving booking terms, and governing law for Flexespaces (A Flexettle Initiative · Gangaur Realtech and Relocations Pvt Ltd).",
      path: "/terms-and-conditions",
    }),
    schemas: [
      buildBreadcrumbSchema("schema-bc-terms", [
        { name: "Home", path: "/" },
        { name: "Terms & Conditions", path: "/terms-and-conditions" },
      ]),
    ],
    customHead: "",
    customFooter: "",
    sitemapInclude: true,
    sitemapPriority: 0.3,
    sitemapChangefreq: "yearly",
    isDeletable: false,
    publishedAt: NOW_ISO,
    createdBy: "system",
    updatedBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];

export const INITIAL_REDIRECTS: RedirectRule[] = [
  {
    id: "redir-legacy-sector44",
    sourcePath: "/sector-44",
    targetUrl: "/coworking/sector-32",
    statusCode: 301,
    isActive: true,
    hits: 0,
    notes: "Legacy Sector 44 URL migrated to /coworking/sector-32",
    createdBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "redir-legacy-udyogvihar",
    sourcePath: "/udyog-vihar",
    targetUrl: "/coworking/udyog-vihar",
    statusCode: 301,
    isActive: true,
    hits: 0,
    notes: "Legacy Udyog Vihar URL migrated to /coworking/udyog-vihar",
    createdBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: "redir-legacy-residences",
    sourcePath: "/residences",
    targetUrl: "/coliving/sushant-lok-phase1",
    statusCode: 301,
    isActive: true,
    hits: 0,
    notes: "Legacy Residences URL migrated to /coliving/sushant-lok-phase1",
    createdBy: "system",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];

export const INITIAL_BLOG_TAXONOMIES: BlogTaxonomyItem[] = [
  {
    id: "tax-cat-managed",
    kind: "category",
    name: "Managed Offices",
    slug: "managed-offices",
    description: "Turnkey custom-built corporate office floors in Gurugram.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-cat-coliving",
    kind: "category",
    name: "Corporate Coliving",
    slug: "corporate-coliving",
    description: "Executive coliving suites, private floors, and guest houses.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-cat-locations",
    kind: "category",
    name: "Gurugram Locations",
    slug: "gurugram-locations",
    description: "Location comparisons across Sector 32, Udyog Vihar & Sushant Lok.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-cat-infra",
    kind: "category",
    name: "Infrastructure",
    slug: "infrastructure",
    description: "Enterprise IT, VLAN fiber, acoustic design, and SLA benchmarks.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-cat-startup",
    kind: "category",
    name: "Startup Playbook",
    slug: "startup-playbook",
    description: "Scaling office footprints cleanly from seed to Series B.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-tag-gurugram",
    kind: "tag",
    name: "Gurugram",
    slug: "gurugram",
    description: "Gurugram commercial and residential real estate.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-tag-sector32",
    kind: "tag",
    name: "Sector 32",
    slug: "sector-32",
    description: "Institutional Area, Sector 32 coworking hub.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-tag-udyogvihar",
    kind: "tag",
    name: "Udyog Vihar",
    slug: "udyog-vihar",
    description: "Phase IV, Udyog Vihar corporate district.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-tag-coliving",
    kind: "tag",
    name: "Corporate Stays",
    slug: "corporate-stays",
    description: "Monthly corporate coliving and onboarding stays.",
    createdAt: NOW_ISO,
  },
  {
    id: "tax-tag-zerocapex",
    kind: "tag",
    name: "Zero CapEx",
    slug: "zero-capex",
    description: "Capital-efficient workspace leasing models.",
    createdAt: NOW_ISO,
  },
];

export const BUNDLED_IMAGE_DEFAULTS: Record<
  string,
  { title: string; altText: string; caption: string; isFeatured?: boolean }
> = {
  "hero-coworking.jpg": {
    title: "Hero Coworking Floor — Gurugram",
    altText:
      "Flexespaces sunlit enterprise coworking floor in Gurugram with glass private cabins and ergonomic desks",
    caption: "Flexespaces flagship coworking floorplate in Gurugram",
    isFeatured: true,
  },
  "hub-sector-32.jpg": {
    title: "Sector 32 Hub Exterior & Reception",
    altText: "Flexespaces Sector 32 Gurugram coworking hub reception and lounge",
    caption: "Institutional Area, Sector 32, Gurugram",
    isFeatured: true,
  },
  "hub-udyog-vihar.jpg": {
    title: "Udyog Vihar Corporate Hub",
    altText:
      "Flexespaces Udyog Vihar Gurugram corporate coworking and managed office floor",
    caption: "Phase IV, Udyog Vihar, Gurugram",
    isFeatured: true,
  },
  "coliving-residence.jpg": {
    title: "Flexespaces Residences Suite",
    altText:
      "Flexespaces Residences sunlit modern corporate coliving suite in Sushant Lok Phase I, Gurugram",
    caption: "Block C, Sushant Lok Phase I, Gurugram",
    isFeatured: true,
  },
  "founder-portrait.jpg": {
    title: "Founder Portrait — Suraj Sharma",
    altText: "Suraj Sharma, Founder & Managing Director of Flexespaces in Gurugram",
    caption: "Suraj Sharma, Founder & Managing Director",
  },
  "sector44-main.jpg": {
    title: "Sector 32 Executive Workstations",
    altText:
      "Flexespaces Sector 32 main executive coworking floor and ergonomic workstations",
    caption: "Sector 32 main enterprise floor",
  },
  "sector44-boardroom.jpg": {
    title: "16-Seater AV Boardroom",
    altText:
      "16-seater glass-walled AV boardroom at Flexespaces Sector 32 Gurugram",
    caption: "Client-ready AV conference suite",
  },
  "sector44-cabins.jpg": {
    title: "Acoustic Private Cabins",
    altText:
      "Sound-insulated glass private office cabins and phone booths at Flexespaces",
    caption: "Lockable private office suites",
  },
  "udyog-vihar-managed-floor.jpg": {
    title: "Udyog Vihar Managed Office Floor",
    altText:
      "Custom-built 2,000–4,000 sq. ft. managed office floor with glass executive cabins at Udyog Vihar",
    caption: "Turnkey managed office floorplate",
  },
  "segment-corporates.jpg": {
    title: "Corporates & MNCs Boardroom",
    altText:
      "Enterprise executive AV boardroom and lounge for MNCs and corporates in Gurugram",
    caption: "Built for corporates and MNC regional HQs",
  },
  "segment-startups.jpg": {
    title: "Startups Collaborative Zone",
    altText: "High-growth startup team collaborating in a flexible Gurugram coworking hub",
    caption: "Plug-and-play workspaces for startups",
  },
  "segment-smes.jpg": {
    title: "SMEs Private Office Wing",
    altText: "Dedicated private cabin wing for scaling SME teams at Flexespaces",
    caption: "Scalable private suites for SMEs",
  },
  "segment-msmes.jpg": {
    title: "MSMEs Flexible Workstations",
    altText: "Ergonomic flexible desks for MSMEs and consulting firms in Gurugram",
    caption: "Zero-CapEx desks for MSMEs",
  },
  "sector49-similar.jpg": {
    title: "Gurugram Workspace Lounge",
    altText: "Modern corporate workspace lounge and hospitality area in Gurugram",
    caption: "Hospitality-driven workspace lounge",
  },
};

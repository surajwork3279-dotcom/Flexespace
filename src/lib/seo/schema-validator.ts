import { DEFAULT_SITE_URL } from "@/lib/db/cms-seed";
import type {
  BlogPost,
  FaqItem,
  PageSchemaEntity,
  SchemaEntityType,
  SchemaValidationIssue,
  SchemaValidationResult,
  SiteGlobalSettings,
} from "@/lib/types";
import { toAbsoluteUrl } from "./metadata";

const SINGLETON_SCHEMA_TYPES = new Set([
  "WebSite",
  "WebPage",
  "Article",
  "BlogPosting",
  "NewsArticle",
  "FAQPage",
  "BreadcrumbList",
]);

interface PropertyRequirements {
  required: string[];
  recommended: string[];
}

const SCHEMA_REQUIREMENTS: Record<string, PropertyRequirements> = {
  Organization: {
    required: ["name", "url"],
    recommended: ["logo", "sameAs", "address"],
  },
  WebSite: {
    required: ["name", "url"],
    recommended: ["publisher"],
  },
  WebPage: {
    required: ["name", "url"],
    recommended: ["description"],
  },
  LocalBusiness: {
    required: ["name", "address"],
    recommended: ["url", "image", "priceRange"],
  },
  Service: {
    required: ["name", "provider"],
    recommended: ["serviceType", "areaServed", "description"],
  },
  Article: {
    required: ["headline", "author", "datePublished"],
    recommended: ["image", "dateModified", "publisher", "description"],
  },
  BlogPosting: {
    required: ["headline", "author", "datePublished"],
    recommended: [
      "image",
      "dateModified",
      "publisher",
      "description",
      "mainEntityOfPage",
    ],
  },
  BreadcrumbList: {
    required: ["itemListElement"],
    recommended: [],
  },
  FAQPage: {
    required: ["mainEntity"],
    recommended: [],
  },
};

function isEmptyValue(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v as object).length === 0;
  return false;
}

export function validateJsonLdSyntax(rawJson: string): {
  ok: boolean;
  parsed: Record<string, unknown> | null;
  error?: string;
} {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, parsed: null, error: "JSON-LD content cannot be empty." };
  }
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        parsed: null,
        error: "JSON-LD root must be a JSON object ({ ... }).",
      };
    }
    return { ok: true, parsed: parsed as Record<string, unknown> };
  } catch (err) {
    return {
      ok: false,
      parsed: null,
      error:
        err instanceof Error
          ? `Invalid JSON syntax: ${err.message}`
          : "Invalid JSON syntax.",
    };
  }
}

export function validateSchemaEntities(
  entities: PageSchemaEntity[],
): SchemaValidationResult {
  const issues: SchemaValidationIssue[] = [];
  const parsedByEntityId: Record<string, Record<string, unknown> | null> = {};

  const seenSingletonTypes = new Map<string, string>();
  const seenIds = new Map<string, string>();

  for (const entity of entities) {
    const syntax = validateJsonLdSyntax(entity.jsonLd);
    parsedByEntityId[entity.id] = syntax.parsed;

    if (!syntax.ok || !syntax.parsed) {
      issues.push({
        entityId: entity.id,
        entityLabel: entity.label || entity.schemaType,
        severity: entity.enabled ? "error" : "warning",
        code: "JSON_SYNTAX_ERROR",
        message: syntax.error || "Invalid JSON syntax.",
      });
      continue;
    }

    const obj = syntax.parsed;
    const context = obj["@context"];
    const contextStr =
      typeof context === "string"
        ? context
        : Array.isArray(context)
          ? context.join(" ")
          : "";

    if (!contextStr.includes("schema.org")) {
      issues.push({
        entityId: entity.id,
        entityLabel: entity.label || entity.schemaType,
        severity: "error",
        code: "MISSING_CONTEXT",
        message: 'Missing or invalid "@context". Expected "https://schema.org".',
      });
    }

    const rawType = obj["@type"];
    const types = Array.isArray(rawType)
      ? rawType.map(String)
      : typeof rawType === "string" && rawType.trim()
        ? [rawType.trim()]
        : [];

    if (types.length === 0) {
      issues.push({
        entityId: entity.id,
        entityLabel: entity.label || entity.schemaType,
        severity: "error",
        code: "MISSING_TYPE",
        message: 'Missing required "@type" property.',
      });
      continue;
    }

    if (entity.enabled) {
      // Check duplicate @id
      if (typeof obj["@id"] === "string" && obj["@id"].trim()) {
        const atId = obj["@id"].trim();
        if (seenIds.has(atId)) {
          issues.push({
            entityId: entity.id,
            entityLabel: entity.label || entity.schemaType,
            severity: "warning",
            code: "DUPLICATE_ID",
            message: `Duplicate "@id" ("${atId}") also used by "${seenIds.get(atId)}".`,
          });
        } else {
          seenIds.set(atId, entity.label || entity.schemaType);
        }
      }

      // Check duplicate singleton @type
      for (const t of types) {
        if (SINGLETON_SCHEMA_TYPES.has(t)) {
          if (seenSingletonTypes.has(t)) {
            issues.push({
              entityId: entity.id,
              entityLabel: entity.label || entity.schemaType,
              severity: "warning",
              code: "DUPLICATE_SCHEMA_TYPE",
              message: `Duplicate "${t}" schema detected on this page (already defined in "${seenSingletonTypes.get(t)}"). Disable or merge to prevent conflicting markup.`,
            });
          } else {
            seenSingletonTypes.set(t, entity.label || entity.schemaType);
          }
        }
      }
    }

    // Check required & recommended properties for known schema types
    for (const t of types) {
      const reqs = SCHEMA_REQUIREMENTS[t];
      if (!reqs) continue;

      for (const field of reqs.required) {
        if (isEmptyValue(obj[field])) {
          issues.push({
            entityId: entity.id,
            entityLabel: entity.label || entity.schemaType,
            severity: "warning",
            code: "MISSING_REQUIRED_PROPERTY",
            message: `${t} is missing required property "${field}".`,
          });
        }
      }
      for (const field of reqs.recommended) {
        if (isEmptyValue(obj[field])) {
          issues.push({
            entityId: entity.id,
            entityLabel: entity.label || entity.schemaType,
            severity: "warning",
            code: "MISSING_RECOMMENDED_PROPERTY",
            message: `${t} is missing recommended property "${field}".`,
          });
        }
      }
    }
  }

  const hasErrors = issues.some((i) => i.severity === "error");
  return {
    valid: !hasErrors,
    issues,
    parsedByEntityId,
  };
}

export function buildSchemaTemplate(
  type: SchemaEntityType,
  context?: {
    siteUrl?: string;
    pageTitle?: string;
    pageDescription?: string;
    pagePath?: string;
    imageUrl?: string;
  },
): string {
  const siteUrl = (context?.siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const pagePath = context?.pagePath || "/";
  const pageUrl = pagePath === "/" ? `${siteUrl}/` : `${siteUrl}${pagePath}`;
  const title = context?.pageTitle || "Flexespaces";
  const description =
    context?.pageDescription ||
    "Smart Coworking, Managed Offices & Corporate Coliving in Gurugram.";
  const image = toAbsoluteUrl(
    context?.imageUrl || "/images/hero-coworking.jpg",
    siteUrl,
  );

  const templates: Record<SchemaEntityType, Record<string, unknown>> = {
    Organization: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Flexespaces",
      legalName: "Gangaur Realtech and Relocations Pvt Ltd",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/icon.svg`,
      sameAs: [
        "https://www.linkedin.com/company/flexettle",
        "https://www.facebook.com/flexettle",
        "https://www.instagram.com/flexettle",
      ],
    },
    WebSite: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Flexespaces",
      url: `${siteUrl}/`,
    },
    WebPage: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      url: pageUrl,
      description,
    },
    LocalBusiness: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: title,
      url: pageUrl,
      image,
      priceRange: "₹5,500–₹6,500 / seat / month",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Institutional Area, Sector 32, Near Rajiv Chowk & NH-48",
        addressLocality: "Gurugram",
        addressRegion: "Haryana",
        postalCode: "122001",
        addressCountry: "IN",
      },
    },
    Service: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: title,
      serviceType: "Coworking & Managed Office Space",
      provider: {
        "@type": "Organization",
        name: "Flexespaces",
        url: `${siteUrl}/`,
      },
      areaServed: "Gurugram, Haryana, India",
      description,
    },
    Article: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      image,
      author: { "@type": "Person", name: "Flexespaces Advisory Team" },
      publisher: {
        "@type": "Organization",
        name: "Flexespaces",
        logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
      },
      datePublished: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      mainEntityOfPage: pageUrl,
    },
    BlogPosting: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description,
      image,
      author: { "@type": "Person", name: "Flexespaces Advisory Team" },
      publisher: {
        "@type": "Organization",
        name: "Flexespaces",
        logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
      },
      datePublished: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      mainEntityOfPage: pageUrl,
    },
    BreadcrumbList: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        ...(pagePath !== "/"
          ? [{ "@type": "ListItem", position: 2, name: title, item: pageUrl }]
          : []),
      ],
    },
    FAQPage: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What workspace formats does Flexespaces offer in Gurugram?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Flexespaces offers Flexible Desks, Private Cabins, 2,000–4,000 sq. ft. Dedicated Managed Offices, and separate Corporate Coliving residences in Gurugram.",
          },
        },
      ],
    },
    Custom: {
      "@context": "https://schema.org",
      "@type": "Thing",
      name: title,
      url: pageUrl,
      description,
    },
  };

  return JSON.stringify(templates[type] || templates.Custom, null, 2);
}

function getTypesFromEntities(entities: PageSchemaEntity[]): Set<string> {
  const types = new Set<string>();
  for (const e of entities) {
    if (!e.enabled) continue;
    const res = validateJsonLdSyntax(e.jsonLd);
    if (res.ok && res.parsed) {
      const t = res.parsed["@type"];
      if (typeof t === "string") types.add(t);
      if (Array.isArray(t)) t.forEach((x) => types.add(String(x)));
    }
  }
  return types;
}

export function generateBlogAutoSchemas(
  blog: BlogPost,
  globalSettings: SiteGlobalSettings,
  fallbackFaqs: FaqItem[] = [],
): PageSchemaEntity[] {
  const siteUrl = (globalSettings.siteUrl || DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
  const manualSchemas = (blog.schemas || []).filter((s) => !s.isAutoGenerated);
  if (blog.autoSchemaEnabled === false) return [];

  const existingTypes = getTypesFromEntities(manualSchemas);
  const autoEntities: PageSchemaEntity[] = [];
  const postUrl = `${siteUrl}/blogs/${blog.slug}`;

  const parsedPub = Date.parse(blog.publishedAt || blog.date);
  const datePublished = Number.isNaN(parsedPub)
    ? new Date().toISOString()
    : new Date(parsedPub).toISOString();
  const parsedMod = Date.parse(blog.updatedAt || blog.publishedAt || blog.date);
  const dateModified = Number.isNaN(parsedMod)
    ? datePublished
    : new Date(parsedMod).toISOString();

  if (!existingTypes.has("BlogPosting") && !existingTypes.has("Article")) {
    autoEntities.push({
      id: `auto-blogposting-${blog.id}`,
      label: "Auto-Generated BlogPosting",
      schemaType: "BlogPosting",
      enabled: true,
      isAutoGenerated: true,
      jsonLd: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: blog.seo?.metaTitle || blog.title,
          description: blog.seo?.metaDescription || blog.excerpt,
          image: toAbsoluteUrl(
            blog.image || globalSettings.defaultOgImage,
            siteUrl,
          ),
          author: {
            "@type": "Person",
            name: blog.author || "Flexespaces Editorial Team",
          },
          publisher: {
            "@type": "Organization",
            name: "Flexespaces",
            url: `${siteUrl}/`,
            logo: {
              "@type": "ImageObject",
              url: `${siteUrl}/icon.svg`,
            },
          },
          datePublished,
          dateModified,
          articleSection: blog.category,
          keywords: (blog.tags || []).join(", "),
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": postUrl,
          },
        },
        null,
        2,
      ),
    });
  }

  if (!existingTypes.has("BreadcrumbList")) {
    autoEntities.push({
      id: `auto-breadcrumb-${blog.id}`,
      label: "Auto-Generated BreadcrumbList",
      schemaType: "BreadcrumbList",
      enabled: true,
      isAutoGenerated: true,
      jsonLd: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${siteUrl}/blogs`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: blog.title,
              item: postUrl,
            },
          ],
        },
        null,
        2,
      ),
    });
  }

  const activeFaqs =
    blog.faqs && blog.faqs.length > 0 ? blog.faqs : fallbackFaqs;
  if (!existingTypes.has("FAQPage") && activeFaqs.length > 0) {
    autoEntities.push({
      id: `auto-faq-${blog.id}`,
      label: "Auto-Generated FAQPage",
      schemaType: "FAQPage",
      enabled: true,
      isAutoGenerated: true,
      jsonLd: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: activeFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        },
        null,
        2,
      ),
    });
  }

  return autoEntities;
}

export function buildAutoFaqSchema(
  items: FaqItem[],
  existingEntities: PageSchemaEntity[],
): PageSchemaEntity | null {
  if (!items || items.length === 0) return null;
  const existingTypes = getTypesFromEntities(existingEntities);
  if (existingTypes.has("FAQPage")) return null;

  return {
    id: "auto-faqpage-schema",
    label: "Auto-Generated FAQPage",
    schemaType: "FAQPage",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      null,
      2,
    ),
  };
}

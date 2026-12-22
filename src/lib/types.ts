export type PropertyType = "coworking" | "coliving";

export interface PropertyHighlightItem {
  label: string;
  value: string;
  accent?: boolean;
}

export interface PropertyImage {
  id: string;
  url: string;
  alt: string;
}

export interface PropertyCapacityRow {
  id: string;
  format: string;
  inventory: string;
  configuration: string;
}

export interface PropertyAmenity {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface PropertyLocationHighlight {
  id: string;
  metric: string;
  description: string;
}

export interface PropertySimilarCard {
  sectionEyebrow: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface PropertyData {
  id: "sector-32" | "udyog-vihar" | "residences";
  slug: string;
  publicRoute: string;
  type: PropertyType;
  headerVariant: "coworking" | "coliving";
  breadcrumbCategory: string;
  breadcrumbCategoryHref: string;
  breadcrumbCurrent: string;
  primaryBadge: string;
  secondaryBadge: string;
  name: string;
  tagline: string;
  address: string;
  overview: string;
  highlightsTitle: string;
  highlightsBadge: string;
  highlights: PropertyHighlightItem[];
  primaryCtaLabel: string;
  whatsappCtaLabel: string;
  whatsappText: string;
  images: PropertyImage[];
  capacityEyebrow: string;
  capacityHeading: string;
  capacityDescription: string;
  capacityCol1Header: string;
  capacityCol2Header: string;
  capacityCol3Header: string;
  capacityRows: PropertyCapacityRow[];
  amenitiesEyebrow: string;
  amenitiesHeading: string;
  amenitiesDescription: string;
  amenities: PropertyAmenity[];
  locationEyebrow: string;
  locationHeading: string;
  locationHighlights: PropertyLocationHighlight[];
  similarSpace: PropertySimilarCard;
  tourEyebrow: string;
  tourHeading: string;
  tourDescription: string;
  tourCtaLabel: string;
  tourWhatsappText: string;
}

export type BlogStatus = "published" | "draft";

export type BlogBlock =
  | {
      id: string;
      type: "heading";
      level: 2 | 3;
      text: string;
    }
  | {
      id: string;
      type: "paragraph";
      text: string;
    }
  | {
      id: string;
      type: "list";
      ordered: boolean;
      items: string[];
    }
  | {
      id: string;
      type: "quote";
      text: string;
    }
  | {
      id: string;
      type: "image";
      url: string;
      alt: string;
      caption?: string;
    };

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  tags: string[];
  status: BlogStatus;
  date: string;
  readTime: string;
  author: string;
  authorRole: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  blocks: BlogBlock[];
}

export type InquirySource = "partner" | "careers";

export interface InquirySubmission {
  id: string;
  source: InquirySource;
  name: string;
  email: string;
  phone: string;
  notes: string;
  createdAt: string;
}

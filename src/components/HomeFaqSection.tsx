"use client";

import { DEFAULT_FAQS } from "@/lib/db/cms-seed";
import type { FaqItem } from "@/lib/types";
import { FaqAccordionBlock } from "./sections/FaqAccordionBlock";

export function HomeFaqSection({
  items = DEFAULT_FAQS,
  eyebrow = "CLARITY & GOVERNANCE",
  heading = "Frequently Asked Questions",
}: {
  items?: FaqItem[];
  eyebrow?: string;
  heading?: string;
}) {
  return (
    <FaqAccordionBlock
      id="faq"
      eyebrow={eyebrow}
      heading={heading}
      items={items.length > 0 ? items : DEFAULT_FAQS}
      background="slate"
    />
  );
}

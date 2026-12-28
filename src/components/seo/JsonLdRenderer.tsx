import { validateJsonLdSyntax } from "@/lib/seo/schema-validator";
import type { PageSchemaEntity } from "@/lib/types";

interface JsonLdRendererProps {
  entities: PageSchemaEntity[];
}

export function JsonLdRenderer({ entities }: JsonLdRendererProps) {
  const validEnabled = (entities || []).filter((e) => {
    if (!e.enabled) return false;
    return validateJsonLdSyntax(e.jsonLd).ok;
  });

  if (validEnabled.length === 0) return null;

  return (
    <>
      {validEnabled.map((entity) => {
        const parsed = validateJsonLdSyntax(entity.jsonLd).parsed;
        if (!parsed) return null;
        // Escape </script sequences safely for inline JSON-LD
        const safeJson = JSON.stringify(parsed).replace(/</g, "\\u003c");
        return (
          <script
            key={entity.id}
            type="application/ld+json"
            data-schema-id={entity.id}
            dangerouslySetInnerHTML={{ __html: safeJson }}
          />
        );
      })}
    </>
  );
}

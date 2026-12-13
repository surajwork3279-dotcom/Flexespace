import React from "react";

interface RichInlineTextProps {
  text: string;
}

/**
 * Safely renders inline **bold** and *italic* formatting without dangerouslySetInnerHTML.
 */
export function RichInlineText({ text }: RichInlineTextProps) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return (
    <>
      {tokens.map((token, idx) => {
        if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-light-on-surface">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
          return (
            <em key={idx} className="italic">
              {token.slice(1, -1)}
            </em>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </>
  );
}

"use client";

import { useEffect, useRef } from "react";

interface InlineEditableProps {
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  multiline?: boolean;
  autoWidth?: boolean;
  className?: string;
  placeholder?: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  dataDesignTextToken?: string;
  ariaLabel?: string;
}

export function InlineEditable({
  value,
  onChange,
  editable,
  multiline = false,
  autoWidth = false,
  className = "",
  placeholder = "Click to edit...",
  as: Tag = "span",
  dataDesignTextToken,
  ariaLabel,
}: InlineEditableProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editable && multiline && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value, editable, multiline]);

  if (!editable) {
    return (
      <Tag className={className} data-design-text-token={dataDesignTextToken}>
        {value}
      </Tag>
    );
  }

  const editClasses = `${className} bg-transparent border border-dashed border-light-primary/40 hover:border-light-primary focus:border-light-primary focus:border-solid focus:bg-light-primary-container/25 focus:outline-none focus:ring-0 rounded px-1 -mx-1 transition-colors duration-state-change`;

  if (multiline) {
    return (
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        className={`${editClasses} w-full resize-none overflow-hidden block`}
      />
    );
  }

  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      size={
        autoWidth ? Math.max((value || placeholder).length + 2, 8) : undefined
      }
      onChange={(e) => onChange(e.target.value)}
      className={`${editClasses} ${autoWidth ? "w-auto max-w-full" : "w-full min-w-[4rem]"}`}
    />
  );
}

interface BrandLogoMarkProps {
  className?: string;
}

export function BrandLogoMark({
  className = "h-9 w-auto shrink-0",
}: BrandLogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 448"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M0 134L240 0V90L0 224V134Z" fill="#10192D" />
      <path d="M12 234L88 191L120 209L44 252L12 234Z" fill="#10192D" />
      <path d="M0 293L240 158V248L0 383V293Z" fill="#DA7B3A" />
      <path d="M12 394L107 340V448L12 394Z" fill="#10192D" />
    </svg>
  );
}

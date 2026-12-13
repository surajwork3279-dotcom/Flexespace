const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats dates consistently as "DD MMM YYYY" (e.g. "08 Dec 2026").
 */
export function formatBlogDate(raw: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (/^\d{2}\s[A-Z][a-z]{2}\s\d{4}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, "0");
    const month = MONTHS[parsed.getMonth()];
    const year = parsed.getFullYear();
    return `${day} ${month} ${year}`;
  }
  return trimmed;
}

export function getTodayBlogDate(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = MONTHS[now.getMonth()];
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
}

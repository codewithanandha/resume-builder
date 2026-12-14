const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-05" -> "May 2024". Returns "" for empty/invalid input; never invents a date. */
export function formatMonth(value: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(value || "");
  if (!m) return "";
  const month = Number(m[2]);
  if (month < 1 || month > 12) return "";
  return `${MONTHS[month - 1]} ${m[1]}`;
}

/**
 * Returns an error message when the range is invalid, otherwise null.
 * - End date may not precede start date.
 * - Ongoing (current) entries need no end date.
 */
export function validateRange(start: string, end: string, current = false): string | null {
  if (current || !start || !end) return null;
  if (end < start) return "End date can't be before the start date.";
  return null;
}

/** Display a range. "Present" only appears when the user ticked current/ongoing. */
export function formatRange(
  start: string,
  end: string,
  opts: { current?: boolean; expected?: boolean } = {},
): string {
  const s = formatMonth(start);
  const e = opts.current ? "Present" : formatMonth(end);
  const eLabel = e && opts.expected && !opts.current ? `Expected ${e}` : e;
  if (s && eLabel) return `${s} – ${eLabel}`;
  return s || eLabel;
}

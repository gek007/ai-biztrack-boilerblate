import { format, formatDistance } from "date-fns";

/**
 * Formats a numeric amount as a currency string using the browser's locale.
 *
 * @param amount - The value to format (number or numeric string)
 * @param currency - ISO 4217 currency code (default: "USD")
 * @returns Formatted currency string (e.g. "$1,234.56")
 */
export function formatCurrency(
  amount: number | string,
  currency: string = "USD"
): string {
  const numericAmount =
    typeof amount === "string" ? parseFloat(amount) : amount;

  if (Number.isNaN(numericAmount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

/**
 * Formats a date value into a human-readable string.
 *
 * @param date - A Date object or ISO date string
 * @param formatStr - A date-fns format pattern (default: "MMM d, yyyy")
 * @returns Formatted date string (e.g. "Jan 5, 2026")
 */
export function formatDate(
  date: string | Date,
  formatStr: string = "MMM d, yyyy"
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(dateObj.getTime())) {
    return "—";
  }

  return format(dateObj, formatStr);
}

/**
 * Formats a date range into a concise human-readable string.
 * Uses relative wording when the range is short, otherwise shows both dates.
 *
 * @param from - Start date
 * @param to - End date
 * @returns Formatted range (e.g. "Jan 1 - Mar 31, 2026" or "Jan 1 - Jan 1, 2026")
 */
export function formatDateRange(from: Date, to: Date): string {
  const sameYear = from.getFullYear() === to.getFullYear();
  const sameMonth =
    sameYear && from.getMonth() === to.getMonth();
  const sameDay = sameMonth && from.getDate() === to.getDate();

  // If both dates are the same day, just show one date
  if (sameDay) {
    return format(from, "MMM d, yyyy");
  }

  // Same year: omit the year on the first date
  if (sameYear) {
    return `${format(from, "MMM d")} – ${format(to, "MMM d, yyyy")}`;
  }

  // Different years: show full dates
  return `${format(from, "MMM d, yyyy")} – ${format(to, "MMM d, yyyy")}`;
}

/**
 * Parses a user-entered currency string into a numeric value.
 * Strips common currency symbols, commas, and whitespace.
 *
 * @param value - Raw input string (e.g. "$1,234.56" or "1234.56")
 * @returns Parsed number, or NaN if the input is not a valid number
 */
export function parseCurrencyInput(value: string): number {
  // Strip currency symbols, commas, and whitespace
  const cleaned = value.replace(/[^0-9.\-]/g, "");
  return parseFloat(cleaned);
}

/**
 * Formats the relative distance between a date and now.
 * Useful for "2 days ago" style labels.
 *
 * @param date - A Date object or ISO date string
 * @returns Relative time string (e.g. "3 days ago")
 */
export function formatRelativeDate(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(dateObj.getTime())) {
    return "—";
  }

  return formatDistance(dateObj, new Date(), { addSuffix: true });
}

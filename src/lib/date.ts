import { formatDistanceToNow, format } from "date-fns";

/**
 * Safely format a date as relative time (e.g., "2 minutes ago")
 * Returns "-" if date is invalid or missing
 */
export function safeRelativeTime(date: any): string {
  if (!date) return "-";

  const parsed = new Date(date);

  if (isNaN(parsed.getTime())) return "-";

  try {
    return formatDistanceToNow(parsed, { addSuffix: true });
  } catch {
    return "-";
  }
}

/**
 * Safely format a date as full date string (e.g., "Apr 20, 2026, 11:04:15 AM")
 * Returns "-" if date is invalid or missing
 */
export function safeFullDate(date: any): string {
  if (!date) return "-";

  const parsed = new Date(date);

  if (isNaN(parsed.getTime())) return "-";

  try {
    return format(parsed, "PPpp");
  } catch {
    return "-";
  }
}

/**
 * Safely format a date as ISO string for CSV export
 * Returns empty string if date is invalid or missing
 */
export function safeIsoDate(date: any): string {
  if (!date) return "";

  const parsed = new Date(date);

  if (isNaN(parsed.getTime())) return "";

  try {
    return parsed.toISOString();
  } catch {
    return "";
  }
}

/**
 * Safely format a date for modal display
 * Returns 'Not available' if date is invalid or missing
 */
export const formatSafeDate = (value?: string | Date | null) => {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (isNaN(date.getTime())) {
    return 'Not available'
  }

  return format(date, 'dd MMM yyyy')
}

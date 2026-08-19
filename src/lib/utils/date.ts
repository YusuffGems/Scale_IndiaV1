import { format, isBefore, isToday, isTomorrow, isValid, parseISO, startOfDay } from "date-fns";

export const ISO_DAY = "yyyy-MM-dd";

/** Parses a stored date, returning null instead of an Invalid Date. */
export function parseDay(value?: Date | string | null): Date | null {
  if (!value) return null;
  const parsed = typeof value === "string" ? parseISO(value) : value;
  return isValid(parsed) ? parsed : null;
}

export function toISODay(value: Date | string): string {
  const d = parseDay(value);
  return d ? format(d, ISO_DAY) : "";
}

/** Month bucket used by the trend chart, e.g. "Mar 26". Blank when unusable. */
export function monthKey(value?: Date | string | null): string {
  const d = parseDay(value);
  return d ? format(d, "MMM yy") : "";
}

export function pretty(value?: string | null, pattern = "dd MMM yyyy"): string {
  const d = parseDay(value);
  return d ? format(d, pattern) : value || "—";
}

export function prettyDateTime(value?: string | null): string {
  return pretty(value, "dd MMM yyyy, HH:mm");
}

export function dayBucket(dateISO: string): "today" | "tomorrow" | "past" | "future" {
  const d = parseDay(dateISO);
  if (!d) return "future";
  if (isToday(d)) return "today";
  if (isTomorrow(d)) return "tomorrow";
  if (isBefore(startOfDay(d), startOfDay(new Date()))) return "past";
  return "future";
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODay(d);
}

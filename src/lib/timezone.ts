import { formatInTimeZone, fromZonedTime, toZonedTime } from "date-fns-tz";

export const BUSINESS_TIMEZONE = "Asia/Kolkata" as const;

/** Format an instant for display in Asia/Kolkata. */
export function formatIst(
  date: Date | string | number,
  pattern = "dd MMM yyyy, HH:mm 'IST'",
): string {
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  return formatInTimeZone(d, BUSINESS_TIMEZONE, pattern);
}

/** Start of calendar day in Asia/Kolkata as UTC Date. */
export function startOfDayIst(isoOrDate: string | Date): Date {
  const zoned = toZonedTime(
    typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate,
    BUSINESS_TIMEZONE,
  );
  zoned.setHours(0, 0, 0, 0);
  return fromZonedTime(zoned, BUSINESS_TIMEZONE);
}

/** End of calendar day in Asia/Kolkata as UTC Date. */
export function endOfDayIst(isoOrDate: string | Date): Date {
  const zoned = toZonedTime(
    typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate,
    BUSINESS_TIMEZONE,
  );
  zoned.setHours(23, 59, 59, 999);
  return fromZonedTime(zoned, BUSINESS_TIMEZONE);
}

/**
 * Pure helper: two half-open ranges [start, end) overlap.
 * Used by tests and pre-checks before relying on DB exclusion constraints.
 */
export function rangesOverlap(
  aStart: Date | string,
  aEnd: Date | string,
  bStart: Date | string,
  bEnd: Date | string,
): boolean {
  const as = new Date(aStart).getTime();
  const ae = new Date(aEnd).getTime();
  const bs = new Date(bStart).getTime();
  const be = new Date(bEnd).getTime();
  if (!(ae > as) || !(be > bs)) return false;
  return as < be && bs < ae;
}

/** Detect whether a candidate booking conflicts with any active appointment. */
export function hasDoubleBookConflict(
  candidate: { startsAt: Date | string; endsAt: Date | string },
  existing: Array<{ startsAt: Date | string; endsAt: Date | string; status: string }>,
): boolean {
  const active = new Set(["pending", "confirmed"]);
  return existing.some(
    (row) =>
      active.has(row.status) &&
      rangesOverlap(candidate.startsAt, candidate.endsAt, row.startsAt, row.endsAt),
  );
}

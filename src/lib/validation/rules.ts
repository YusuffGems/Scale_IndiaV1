export type Severity = "error" | "warning";

export interface RowIssue {
  row: number;
  field: string;
  message: string;
  severity: Severity;
}

export const RE = {
  mobile: /^[6-9]\d{9}$/,
  aadhaar4: /^\d{4}$/,
  isoDate: /^\d{4}-\d{2}-\d{2}$/,
  time: /^([01]\d|2[0-3]):[0-5]\d$/,
  qpCode: /^[A-Z]{2,4}\/[A-Z]\d{3,5}[A-Z]{0,3}$/i,
};

export function required(value: unknown): boolean {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

export function duplicates<T>(rows: T[], pick: (row: T) => string): Set<string> {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  rows.forEach((row) => {
    const key = (pick(row) ?? "").toString().trim().toLowerCase();
    if (!key) return;
    if (seen.has(key)) dupes.add(key);
    seen.add(key);
  });
  return dupes;
}

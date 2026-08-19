export type ParsedTable = Record<string, string>[];

export interface ParseResult {
  rows: ParsedTable;
  rawText?: string;
  note?: string;
}

export const SUPPORTED_IMPORT_EXTENSIONS = ["txt", "doc", "docx", "pdf", "xlsx", "xls", "csv", "json", "xml"] as const;

export function extensionOf(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function normaliseKeys(row: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  Object.entries(row).forEach(([key, value]) => {
    const clean = key.trim().replace(/\s+|\./g, "").replace(/^./, (c) => c.toLowerCase());
    out[clean] = value === null || value === undefined ? "" : String(value).trim();
  });
  return out;
}

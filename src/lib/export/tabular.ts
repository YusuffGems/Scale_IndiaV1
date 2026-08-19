import * as XLSX from "xlsx";
import { downloadBlob } from "@/lib/utils/format";

export interface ExportColumn<T> {
  header: string;
  value: (row: T) => string | number;
}

export function toMatrix<T>(rows: T[], columns: ExportColumn<T>[]): (string | number)[][] {
  return [columns.map((c) => c.header), ...rows.map((row) => columns.map((c) => c.value(row) ?? ""))];
}

export function exportExcel<T>(rows: T[], columns: ExportColumn<T>[], fileName: string, sheetName = "Data"): void {
  const sheet = XLSX.utils.aoa_to_sheet(toMatrix(rows, columns));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, sheetName.slice(0, 31));
  XLSX.writeFile(book, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`);
}

export function exportCsv<T>(rows: T[], columns: ExportColumn<T>[], fileName: string): void {
  const matrix = toMatrix(rows, columns);
  const csv = matrix
    .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName.endsWith(".csv") ? fileName : `${fileName}.csv`);
}

export function downloadTemplate(headers: string[], sample: Record<string, string>[], fileName: string): void {
  const sheet = XLSX.utils.json_to_sheet(sample, { header: headers });
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Template");
  XLSX.writeFile(book, fileName);
}

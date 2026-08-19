import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { loadBrandLogos, scaledWidth } from "./logos";
import type { ExportColumn } from "./tabular";

export const BRAND_BLUE: [number, number, number] = [11, 110, 180];

export function newDocument(orientation: "p" | "l" = "p"): jsPDF {
  return new jsPDF({ orientation, unit: "pt", format: "a4" });
}

export function drawHeader(doc: jsPDF, title: string, subtitle?: string): number {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...BRAND_BLUE);
  doc.rect(0, 0, width, 56, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text("SCALE INDIA · Leather Sector Skill Council", 40, 26);
  doc.setFontSize(10);
  doc.text(title, 40, 44);
  doc.setTextColor(20, 20, 20);
  if (subtitle) {
    doc.setFontSize(9);
    doc.text(subtitle, width - 40, 44, { align: "right" });
  }
  return 76;
}

const LOGO_HEIGHT = 34;

/**
 * Letterhead carrying both marks - SCALE INDIA on the left, Leather Sector
 * Skill Council on the right - used by every signed document.
 */
export async function drawLetterhead(doc: jsPDF, title: string, subtitle?: string): Promise<number> {
  const { scale, lssc } = await loadBrandLogos();
  const width = doc.internal.pageSize.getWidth();

  if (scale) doc.addImage(scale.dataUrl, "PNG", 40, 26, scaledWidth(scale, LOGO_HEIGHT), LOGO_HEIGHT);
  if (lssc) {
    const w = scaledWidth(lssc, LOGO_HEIGHT);
    doc.addImage(lssc.dataUrl, "PNG", width - 40 - w, 24, w, LOGO_HEIGHT);
  }

  doc.setDrawColor(...BRAND_BLUE);
  doc.setLineWidth(1.2);
  doc.line(40, 74, width - 40, 74);

  doc.setTextColor(...BRAND_BLUE);
  doc.setFontSize(13);
  doc.text(title, width / 2, 92, { align: "center" });

  if (subtitle) {
    doc.setTextColor(74, 90, 115);
    doc.setFontSize(9);
    doc.text(subtitle, width / 2, 106, { align: "center" });
  }

  doc.setTextColor(12, 21, 36);
  return subtitle ? 128 : 116;
}

export function exportPdfTable<T>(rows: T[], columns: ExportColumn<T>[], title: string, fileName: string): void {
  const doc = newDocument(columns.length > 6 ? "l" : "p");
  const startY = drawHeader(doc, title, new Date().toLocaleString("en-IN"));
  autoTable(doc, {
    startY,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(c.value(row) ?? ""))),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: BRAND_BLUE, textColor: 255 },
    alternateRowStyles: { fillColor: [244, 247, 251] },
  });
  doc.save(fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`);
}

export function printTable<T>(rows: T[], columns: ExportColumn<T>[], title: string): void {
  const html = `<!doctype html><html><head><title>${title}</title>
    <style>body{font-family:system-ui;padding:24px;color:#0C1524}
    h1{font-size:16px;margin:0 0 4px}p{font-size:11px;color:#4A5A73;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}
    th{background:#0B6EB4;color:#fff;text-align:left;padding:6px}
    td{border-bottom:1px solid #E2E8F0;padding:6px}</style></head><body>
    <h1>SCALE INDIA · ${title}</h1><p>Generated ${new Date().toLocaleString("en-IN")}</p>
    <table><thead><tr>${columns.map((c) => `<th>${c.header}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${columns.map((c) => `<td>${String(c.value(row) ?? "")}</td>`).join("")}</tr>`).join("")}</tbody>
    </table><script>window.onload=()=>window.print()</script></body></html>`;
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
}

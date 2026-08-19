import Papa from "papaparse";
import * as XLSX from "xlsx";
import { normaliseKeys, type ParseResult } from "./types";

export async function parseCsv(file: File): Promise<ParseResult> {
  const text = await file.text();
  const parsed = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true });
  return { rows: parsed.data.map(normaliseKeys), rawText: text };
}

export async function parseXlsx(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const book = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheet = book.Sheets[book.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "", raw: false });
  return { rows: json.map(normaliseKeys) };
}

export async function parseJson(file: File): Promise<ParseResult> {
  const text = await file.text();
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : Array.isArray(data?.questions) ? data.questions : Array.isArray(data?.rows) ? data.rows : [data];
  return { rows: list.map(normaliseKeys), rawText: text };
}

export async function parseXml(file: File): Promise<ParseResult> {
  const text = await file.text();
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const candidates = Array.from(doc.querySelectorAll("question, row, record, item"));
  const rows = candidates.map((node) => {
    const entry: Record<string, unknown> = {};
    Array.from(node.attributes).forEach((attr) => (entry[attr.name] = attr.value));
    Array.from(node.children).forEach((child) => (entry[child.tagName] = child.textContent ?? ""));
    return normaliseKeys(entry);
  });
  return { rows, rawText: text };
}

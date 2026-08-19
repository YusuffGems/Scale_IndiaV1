import { extensionOf, type ParseResult } from "./types";
import { parseCsv, parseJson, parseXlsx, parseXml } from "./tabular";
import { parseDoc, parseDocx, parsePdf, parseTxt } from "./document";

export * from "./types";

/** Single entry point used by every drag-and-drop surface in the portal. */
export async function parseFile(file: File): Promise<ParseResult> {
  switch (extensionOf(file.name)) {
    case "csv":
      return parseCsv(file);
    case "xlsx":
    case "xls":
      return parseXlsx(file);
    case "json":
      return parseJson(file);
    case "xml":
      return parseXml(file);
    case "txt":
      return parseTxt(file);
    case "docx":
      return parseDocx(file);
    case "doc":
      return parseDoc(file);
    case "pdf":
      return parsePdf(file);
    default:
      return { rows: [], note: `${extensionOf(file.name).toUpperCase() || "This"} files are not supported for import.` };
  }
}

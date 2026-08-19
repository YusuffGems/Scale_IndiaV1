import { readZipEntry } from "./zip";
import type { ParseResult } from "./types";
import { questionsFromText } from "./questionText";

export async function parseTxt(file: File): Promise<ParseResult> {
  const text = await file.text();
  return { rows: questionsFromText(text), rawText: text };
}

export async function parseDocx(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const xml = await readZipEntry(buffer, "word/document.xml");
  if (!xml) return { rows: [], note: "No readable document body was found in this file." };
  const text = xml
    .replace(/<w:p[^>]*>/g, "\n")
    .replace(/<w:tab[^>]*\/>/g, "\t")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n");
  return { rows: questionsFromText(text), rawText: text };
}

/** Legacy .doc: pull readable runs out of the binary as a best effort. */
export async function parseDoc(file: File): Promise<ParseResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let out = "";
  let run = "";
  for (const byte of bytes) {
    const printable = byte === 10 || byte === 13 || (byte >= 32 && byte < 127);
    if (printable) run += String.fromCharCode(byte);
    else {
      if (run.length > 4) out += run + "\n";
      run = "";
    }
  }
  const text = out.replace(/\n{3,}/g, "\n\n");
  return { rows: questionsFromText(text), rawText: text, note: "Legacy .doc files are read as plain text. Check the parsed questions before importing." };
}

/** PDF: extracts text drawing operators from uncompressed and flate streams. */
export async function parsePdf(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const raw = new TextDecoder("latin1").decode(bytes);
  const chunks: string[] = [];

  const streamPattern = /stream\r?\n([\s\S]*?)endstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamPattern.exec(raw))) {
    const slice = match[1];
    let decoded = slice;
    if (typeof DecompressionStream !== "undefined" && slice.charCodeAt(0) === 0x78) {
      try {
        const data = Uint8Array.from(slice, (c) => c.charCodeAt(0));
        const stream = new Blob([data as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
        decoded = await new Response(stream).text();
      } catch {
        continue;
      }
    }
    const textPattern = /\((?:\\.|[^\\()])*\)\s*Tj|\[(?:[^\]]*)\]\s*TJ/g;
    const found = decoded.match(textPattern);
    if (found) {
      chunks.push(
        found
          .map((token) => (token.match(/\((?:\\.|[^\\()])*\)/g) ?? []).map((s) => s.slice(1, -1)).join(""))
          .join(" "),
      );
    }
  }

  const text = chunks.join("\n").replace(/\\(\d{3}|.)/g, " ").replace(/\s{2,}/g, " ").replace(/\n{3,}/g, "\n\n");
  if (!text.trim()) {
    return { rows: [], note: "No selectable text was found. Scanned PDFs need OCR before import." };
  }
  return { rows: questionsFromText(text), rawText: text };
}

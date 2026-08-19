/**
 * Minimal ZIP reader used to pull `word/document.xml` out of a .docx without
 * adding a compression dependency. Handles stored and deflated entries.
 */
interface ZipEntry {
  name: string;
  compressed: Uint8Array;
  method: number;
}

function readEntries(buffer: ArrayBuffer): ZipEntry[] {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const entries: ZipEntry[] = [];
  for (let i = 0; i < bytes.length - 4; i++) {
    if (view.getUint32(i, true) !== 0x04034b50) continue;
    const method = view.getUint16(i + 8, true);
    const compressedSize = view.getUint32(i + 18, true);
    const nameLength = view.getUint16(i + 26, true);
    const extraLength = view.getUint16(i + 28, true);
    const nameStart = i + 30;
    const name = new TextDecoder().decode(bytes.subarray(nameStart, nameStart + nameLength));
    const dataStart = nameStart + nameLength + extraLength;
    if (compressedSize > 0) {
      entries.push({ name, method, compressed: bytes.subarray(dataStart, dataStart + compressedSize) });
    }
  }
  return entries;
}

async function inflate(data: Uint8Array, method: number): Promise<string> {
  if (method === 0) return new TextDecoder().decode(data);
  if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot unzip the file");
  const stream = new Blob([data as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Response(stream).text();
}

export async function readZipEntry(buffer: ArrayBuffer, entryName: string): Promise<string | null> {
  const entry = readEntries(buffer).find((e) => e.name === entryName);
  if (!entry) return null;
  return inflate(entry.compressed, entry.method);
}

import { downloadBlob } from "@/lib/utils/format";
import { getBlob } from "./blobStore";
import type { CaptureRecord } from "@/types";

function toBlob(dataUrl: string): Blob {
  const [meta, encoded] = dataUrl.split(",");
  const mime = meta.match(/:(.*?);/)?.[1] ?? "application/octet-stream";
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Resolves a capture to a blob, whether it lives inline or in the media store. */
export async function captureBlob(record: CaptureRecord): Promise<Blob | null> {
  if (record.blobKey) {
    const stored = await getBlob(record.blobKey);
    if (stored) return stored;
  }
  return record.dataUrl ? toBlob(record.dataUrl) : null;
}

export function captureFileName(record: CaptureRecord): string {
  const extension = record.fileName.includes(".") ? record.fileName.split(".").pop() : record.mimeType.split("/")[1];
  const parts = [record.assessmentId, record.kind, record.candidateCode].filter(Boolean).join("_");
  return `${parts}.${extension ?? "jpg"}`;
}

/** Downloads a stored capture with a descriptive, traceable file name. */
export async function downloadCapture(record: CaptureRecord): Promise<boolean> {
  const blob = await captureBlob(record);
  if (!blob) return false;
  downloadBlob(blob, captureFileName(record));
  return true;
}

export async function openCapture(record: CaptureRecord): Promise<void> {
  const blob = await captureBlob(record);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function readableSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

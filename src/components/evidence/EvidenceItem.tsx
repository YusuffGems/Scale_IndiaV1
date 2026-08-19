"use client";

import { useEffect, useState } from "react";
import { Download, Eye, FileText, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { captureBlob, downloadCapture, openCapture, readableSize } from "@/lib/media/download";
import { prettyDateTime } from "@/lib/utils/date";
import type { CaptureRecord } from "@/types";

/** A single assessor capture with its metadata, view and download controls. */
export function EvidenceItem({ record }: { record: CaptureRecord }) {
  const isImage = record.mimeType.startsWith("image/");
  const isVideo = record.mimeType.startsWith("video/");
  const [preview, setPreview] = useState<string | null>(record.dataUrl ?? null);

  useEffect(() => {
    if (record.dataUrl || !record.blobKey) return;
    let url: string | null = null;
    let cancelled = false;
    captureBlob(record).then((blob) => {
      if (!blob || cancelled) return;
      url = URL.createObjectURL(blob);
      setPreview(url);
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [record]);

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-surface dark:border-ink-700 dark:bg-ink-900/70">
      <div className="grid h-36 place-items-center bg-canvas dark:bg-ink-700/40">
        {isImage && preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={record.kind} className="h-36 w-full object-cover" />
        ) : isVideo && preview ? (
          <video src={preview} controls className="h-36 w-full object-cover" />
        ) : (
          <div className="text-center text-[11px] text-ink-300">
            {isVideo ? <Video size={22} className="mx-auto mb-1" /> : <FileText size={22} className="mx-auto mb-1" />}
            {record.stored ? "Loading preview…" : "File not stored on this device"}
          </div>
        )}
      </div>

      <div className="space-y-1.5 p-3 text-[11px]">
        <p className="text-sm font-medium capitalize text-ink-900 dark:text-white">{record.kind.replace(/-/g, " ")}</p>
        {record.candidateCode ? <p className="font-mono text-ink-500">{record.candidateCode}</p> : null}
        <p className="truncate text-ink-500">{record.fileName} · {readableSize(record.sizeBytes)}</p>
        <p className="text-ink-500">
          {record.geo.latitude !== null ? `${record.geo.latitude.toFixed(5)}, ${record.geo.longitude?.toFixed(5)}` : "No GPS"}
        </p>
        <p className="text-ink-500">{prettyDateTime(record.geo.capturedAt)}</p>
        <p className="truncate text-ink-300">{record.assessorCode} · {record.geo.device}</p>

        <div className="flex gap-1.5 pt-1">
          <Button size="sm" variant="outline" disabled={!record.stored} onClick={() => openCapture(record)}>
            <Eye size={13} /> View
          </Button>
          <Button size="sm" variant="outline" disabled={!record.stored} onClick={() => downloadCapture(record)}>
            <Download size={13} /> Download
          </Button>
        </div>
      </div>
    </article>
  );
}

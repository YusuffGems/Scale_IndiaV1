"use client";

import { useState } from "react";
import { Camera, MapPin } from "lucide-react";
import { BATCH_PHOTO_TYPES, type Batch, type BatchPhotoType } from "@/types";
import { repo } from "@/lib/services/repositories";
import { useRefresh } from "@/hooks/useCollection";
import { useGeoStamp } from "@/hooks/useGeo";
import { useToastStore } from "@/store/toastStore";
import { prettyDateTime } from "@/lib/utils/date";
import { candidatesOf } from "@/lib/services/batch.service";

/**
 * Mandatory batch photographs. Each capture stores GPS, timestamp, candidate
 * count, device information and the batch ID used as the watermark.
 */
export function BatchPhotos({ batch }: { batch: Batch }) {
  const refresh = useRefresh();
  const toast = useToastStore((s) => s.push);
  const { capture, error } = useGeoStamp();
  const [busy, setBusy] = useState<string | null>(null);

  const attach = async (type: BatchPhotoType, file: File) => {
    setBusy(type);
    const geo = await capture();
    const photos = batch.photos.filter((photo) => photo.type !== type);
    repo.batches.update(batch.id, {
      photos: [...photos, {
        type,
        fileName: file.name,
        geo,
        candidateCount: candidatesOf(batch.id).length,
        watermark: `${batch.batchCode} · ${new Date().toLocaleString("en-IN")}`,
      }],
    });
    setBusy(null);
    toast(`${type} captured`);
    refresh();
  };

  return (
    <div className="space-y-3">
      {error ? <p className="rounded-lg bg-brand-yellow/15 px-3 py-2 text-xs text-[#8a6b00]">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BATCH_PHOTO_TYPES.map((type) => {
          const photo = batch.photos.find((p) => p.type === type);
          return (
            <div key={type} className="rounded-xl border border-line p-4 dark:border-ink-700">
              <p className="text-sm font-medium text-ink-900 dark:text-white">{type}</p>
              {photo ? (
                <div className="mt-2 space-y-1 text-[11px] text-ink-500">
                  <p className="truncate">{photo.fileName}</p>
                  <p className="flex items-center gap-1">
                    <MapPin size={11} />
                    {photo.geo.latitude !== null ? `${photo.geo.latitude.toFixed(5)}, ${photo.geo.longitude?.toFixed(5)}` : "Location unavailable"}
                  </p>
                  <p>{prettyDateTime(photo.geo.capturedAt)}</p>
                  <p>{photo.candidateCount} candidates · {photo.geo.device}</p>
                  <p className="rounded bg-canvas px-2 py-1 font-mono text-[10px] dark:bg-ink-700/50">{photo.watermark}</p>
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-ink-300">Not captured yet</p>
              )}
              <label className="mt-3 block cursor-pointer">
                <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs text-ink-700 hover:border-brand-blue hover:text-brand-blue dark:text-ink-100">
                  <Camera size={14} /> {busy === type ? "Capturing…" : photo ? "Retake" : "Capture"}
                </span>
                <input type="file" accept="image/*" capture="environment" className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) attach(type, file); }} />
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}

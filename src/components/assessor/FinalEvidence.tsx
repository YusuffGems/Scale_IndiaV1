"use client";

import { useState } from "react";
import { CheckCircle2, FileUp, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CameraCapture } from "./CameraCapture";
import { compressImage, watermark } from "@/lib/media/image";
import { readableSize } from "@/lib/media/download";
import { useGeoStamp } from "@/hooks/useGeo";
import { prettyDateTime } from "@/lib/utils/date";
import type { CaptureRecord, GeoStamp } from "@/types";

interface Props {
  photos: CaptureRecord[];
  videos: CaptureRecord[];
  signedAttendance?: CaptureRecord;
  watermarkLines: string[];
  onPhoto: (dataUrl: string, file: { name: string; type: string; size: number }, geo: GeoStamp) => void;
  onVideo: (file: File, geo: GeoStamp) => void;
  onSignedSheet: (file: File, geo: GeoStamp) => void;
  onRemovePhoto: (id: string) => void;
  onRemoveVideo: (id: string) => void;
}

/** Centre, group, practical and assessment evidence plus the signed sheet. */
export function FinalEvidence(props: Props) {
  const { capture } = useGeoStamp();
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);

  const savePhoto = async (raw: string, file: { name: string; type: string; size: number }) => {
    setBusy(true);
    const geo = await capture();
    const stamped = await watermark(raw, [...props.watermarkLines, prettyDateTime(geo.capturedAt)]);
    const blob = await fetch(stamped).then((r) => r.blob());
    const compressed = await compressImage(blob);
    setBusy(false);
    setCamera(false);
    props.onPhoto(compressed, { ...file, size: Math.round(compressed.length * 0.75) }, geo);
  };

  const pickPhoto = async (file: File) => {
    setBusy(true);
    const geo = await capture();
    const compressed = await compressImage(file);
    setBusy(false);
    props.onPhoto(compressed, { name: file.name, type: "image/jpeg", size: Math.round(compressed.length * 0.75) }, geo);
  };

  const pickMedia = async (file: File, handler: (file: File, geo: GeoStamp) => void) => {
    setBusy(true);
    const geo = await capture();
    setBusy(false);
    handler(file, geo);
  };

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Assessment photos</p>
        <p className="text-xs text-ink-500">Centre photos, group photos, practical activity photos and assessment photos.</p>

        {camera ? (
          <CameraCapture facing="environment" onCaptured={savePhoto} captureLabel="Capture photo" saveLabel="Save photo" busy={busy} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" onClick={() => setCamera(true)}>Capture photo</Button>
            <label className="cursor-pointer">
              <span className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line text-sm text-ink-700 dark:text-ink-100">
                <FileUp size={16} /> From gallery
              </span>
              <input type="file" accept="image/*" className="hidden"
                onChange={(e) => { const file = e.target.files?.[0]; if (file) pickPhoto(file); }} />
            </label>
          </div>
        )}

        {props.photos.length ? (
          <div className="grid grid-cols-3 gap-2">
            {props.photos.map((photo) => (
              <div key={photo.id} className="relative overflow-hidden rounded-xl border border-line dark:border-ink-700">
                {photo.dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.dataUrl} alt="Evidence" className="h-24 w-full object-cover" />
                ) : (
                  <div className="grid h-24 place-items-center text-[10px] text-ink-300">No preview</div>
                )}
                <button onClick={() => props.onRemovePhoto(photo.id)} aria-label="Delete photo"
                  className="absolute right-1 top-1 rounded-md bg-ink-900/70 p-1 text-white">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Assessment videos</p>
        <label className="cursor-pointer">
          <span className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line text-sm text-ink-700 dark:text-ink-100">
            <Video size={16} /> {busy ? "Saving…" : "Record or upload video"}
          </span>
          <input type="file" accept="video/*" capture="environment" className="hidden"
            onChange={(e) => { const file = e.target.files?.[0]; if (file) pickMedia(file, props.onVideo); }} />
        </label>
        <ul className="space-y-1.5">
          {props.videos.map((video) => (
            <li key={video.id} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs dark:border-ink-700">
              <Video size={14} className="text-ink-500" />
              <span className="min-w-0 flex-1 truncate">{video.fileName}</span>
              <span className="text-ink-300">{readableSize(video.sizeBytes)}</span>
              <button onClick={() => props.onRemoveVideo(video.id)} aria-label="Delete video" className="text-brand-red"><Trash2 size={13} /></button>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-ink-300">Videos are stored in full and stay downloadable from the admin evidence screen.</p>
      </section>

      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Signed attendance sheet</p>
        <label className="cursor-pointer">
          <span className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line text-sm text-ink-700 dark:text-ink-100">
            <FileUp size={16} /> Upload signed attendance sheet
          </span>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
            onChange={(e) => { const file = e.target.files?.[0]; if (file) pickMedia(file, props.onSignedSheet); }} />
        </label>
        {props.signedAttendance ? (
          <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
            <CheckCircle2 size={17} /> Attendance Sheet Uploaded
          </p>
        ) : null}
      </section>
    </div>
  );
}

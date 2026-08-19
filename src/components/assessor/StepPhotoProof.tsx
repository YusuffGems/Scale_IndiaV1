"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { CameraCapture } from "./CameraCapture";
import { Button } from "@/components/ui/Button";
import { compressImage, watermark } from "@/lib/media/image";
import { useGeoStamp } from "@/hooks/useGeo";
import { prettyDateTime } from "@/lib/utils/date";
import type { CaptureRecord, GeoStamp } from "@/types";

interface Props {
  title: string;
  instruction: string;
  facing: "user" | "environment";
  captureLabel: string;
  saveLabel: string;
  verifiedLabel: string;
  watermarkLines: string[];
  existing?: CaptureRecord;
  onSave: (dataUrl: string, file: { name: string; type: string; size: number }, geo: GeoStamp) => void;
}

/** Live photograph with GPS and timestamp burned into the image. */
export function StepPhotoProof(props: Props) {
  const { capture } = useGeoStamp();
  const [busy, setBusy] = useState(false);
  const [retaking, setRetaking] = useState(false);

  const save = async (raw: string, file: { name: string; type: string; size: number }) => {
    setBusy(true);
    const geo = await capture();
    const stamped = await watermark(raw, [
      ...props.watermarkLines,
      `${geo.latitude?.toFixed(5) ?? "no GPS"}, ${geo.longitude?.toFixed(5) ?? ""}`,
      prettyDateTime(geo.capturedAt),
    ]);
    const blob = await fetch(stamped).then((r) => r.blob());
    const compressed = await compressImage(blob);
    setBusy(false);
    setRetaking(false);
    props.onSave(compressed, { ...file, size: Math.round(compressed.length * 0.75) }, geo);
  };

  if (props.existing && !retaking) {
    return (
      <div className="space-y-3">
        {props.existing.dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={props.existing.dataUrl} alt={props.title} className="w-full rounded-2xl" />
        ) : null}
        <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
          <CheckCircle2 size={17} /> {props.verifiedLabel}
        </p>
        <Button className="w-full" size="lg" variant="outline" onClick={() => setRetaking(true)}>Retake</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-500">{props.instruction}</p>
      <CameraCapture facing={props.facing} onCaptured={save} captureLabel={props.captureLabel} saveLabel={props.saveLabel} busy={busy} />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, SwitchCamera } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  facing: "user" | "environment";
  onCaptured: (dataUrl: string, file: { name: string; type: string; size: number }) => void;
  captureLabel: string;
  saveLabel: string;
  busy?: boolean;
}

/**
 * Live camera capture. Gallery selection is deliberately unavailable so the
 * photograph can only come from the device camera at the centre.
 */
export function CameraCapture({ facing, onCaptured, captureLabel, saveLabel, busy }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [mode, setMode] = useState<"user" | "environment">(facing);
  const [shot, setShot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode }, audio: false });
        if (cancelled) return stream.getTracks().forEach((track) => track.stop());
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setError(null);
      } catch {
        setError("Camera permission is required. Allow camera access and reload this screen.");
      }
    };
    if (!shot) start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [mode, shot]);

  const snap = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 960;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setShot(canvas.toDataURL("image/jpeg", 0.85));
  };

  if (error) {
    return <p className="rounded-xl bg-brand-red/10 px-4 py-3 text-sm text-[#a72c14]">{error}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-ink-900">
        {shot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shot} alt="Captured preview" className="w-full" />
        ) : (
          <video ref={videoRef} autoPlay playsInline muted className="w-full" />
        )}
      </div>

      {shot ? (
        <div className="grid grid-cols-2 gap-2">
          <Button size="lg" variant="outline" onClick={() => setShot(null)}><RefreshCw size={16} /> Retake</Button>
          <Button
            size="lg"
            disabled={busy}
            onClick={() => onCaptured(shot, { name: `capture_${Date.now()}.jpg`, type: "image/jpeg", size: Math.round(shot.length * 0.75) })}
          >
            {busy ? "Saving…" : saveLabel}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Button size="lg" onClick={snap}><Camera size={16} /> {captureLabel}</Button>
          <Button size="lg" variant="outline" onClick={() => setMode(mode === "user" ? "environment" : "user")} aria-label="Switch camera">
            <SwitchCamera size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}

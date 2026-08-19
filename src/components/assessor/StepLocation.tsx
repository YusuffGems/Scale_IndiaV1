"use client";

import { useState } from "react";
import { CheckCircle2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useGeoStamp } from "@/hooks/useGeo";
import { prettyDateTime } from "@/lib/utils/date";
import type { GeoStamp } from "@/types";

interface Props {
  location?: GeoStamp;
  onCaptured: (geo: GeoStamp) => void;
}

/** Location must be verified before the candidate list unlocks. */
export function StepLocation({ location, onCaptured }: Props) {
  const { capture } = useGeoStamp();
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);

  const run = async () => {
    setBusy(true);
    const geo = await capture();
    setBusy(false);
    if (geo.latitude === null) return setDenied(true);
    setDenied(false);
    onCaptured(geo);
  };

  const verified = Boolean(location?.latitude);
  const bbox = location?.latitude
    ? `${(location.longitude ?? 0) - 0.004},${location.latitude - 0.003},${(location.longitude ?? 0) + 0.004},${location.latitude + 0.003}`
    : null;

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-500">
        Your location is recorded against this batch before the candidate list opens.
      </p>

      {bbox ? (
        <iframe
          title="Location preview"
          className="h-56 w-full rounded-2xl border border-line"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${location?.latitude},${location?.longitude}`}
        />
      ) : (
        <div className="grid h-56 place-items-center rounded-2xl border border-dashed border-line text-sm text-ink-300 dark:border-ink-700">
          Map preview appears after capture
        </div>
      )}

      {location ? (
        <dl className="space-y-1.5 rounded-2xl border border-line p-4 text-xs dark:border-ink-700">
          {[
            ["Latitude", location.latitude?.toFixed(6) ?? "—"],
            ["Longitude", location.longitude?.toFixed(6) ?? "—"],
            ["GPS accuracy", location.accuracy ? `${Math.round(location.accuracy)} m` : "—"],
            ["Date and time", prettyDateTime(location.capturedAt)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-ink-500">{label}</dt>
              <dd className="font-mono text-ink-900 dark:text-white">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {denied ? (
        <p className="rounded-xl bg-brand-red/10 px-4 py-3 text-sm text-[#a72c14]">
          Location could not be captured. Turn on GPS and allow location permission — the batch cannot continue without it.
        </p>
      ) : null}

      {verified ? (
        <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
          <CheckCircle2 size={17} /> Location Verified
        </p>
      ) : null}

      <Button className="w-full" size="lg" onClick={run} disabled={busy}>
        <MapPin size={17} /> {busy ? "Capturing…" : verified ? "Capture again" : "Capture location"}
      </Button>
    </div>
  );
}

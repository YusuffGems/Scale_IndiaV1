"use client";

import { useState } from "react";
import type { GeoStamp } from "@/types";
import { deviceFingerprint } from "@/lib/auth/session";

/** Captures a GPS + timestamp + device stamp for evidence and batch photos. */
export function useGeoStamp() {
  const [stamp, setStamp] = useState<GeoStamp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const capture = () =>
    new Promise<GeoStamp>((resolve) => {
      const fallback: GeoStamp = {
        latitude: null,
        longitude: null,
        capturedAt: new Date().toISOString(),
        device: deviceFingerprint(),
      };
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setError("Location is not available on this device.");
        setStamp(fallback);
        return resolve(fallback);
      }
      setBusy(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next: GeoStamp = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            capturedAt: new Date().toISOString(),
            device: deviceFingerprint(),
          };
          setStamp(next);
          setBusy(false);
          setError(null);
          resolve(next);
        },
        () => {
          setError("Turn on location to attach GPS to this evidence.");
          setStamp(fallback);
          setBusy(false);
          resolve(fallback);
        },
        { enableHighAccuracy: true, timeout: 8000 },
      );
    });

  return { stamp, error, busy, capture };
}

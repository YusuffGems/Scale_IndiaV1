"use client";

import { useCallback, useEffect, useState } from "react";
import { useUiStore } from "@/store/uiStore";
import { ensureSeeded } from "@/lib/db/seed";

/**
 * Reads a collection through a service function and re-reads whenever any
 * screen calls `refresh()`. Keeps pages free of storage details.
 */
export function useCollection<T>(read: () => T[], deps: unknown[] = []): { rows: T[]; loading: boolean; reload: () => void } {
  const revision = useUiStore((s) => s.revision);
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    ensureSeeded();
    setRows(read());
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload, revision]);

  return { rows, loading, reload };
}

export function useRefresh(): () => void {
  return useUiStore((s) => s.refresh);
}

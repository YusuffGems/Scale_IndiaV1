"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import type { RowAction } from "./types";
import { cn } from "@/lib/utils/cn";

export function RowMenu<T>({ row, actions }: { row: T; actions: RowAction<T>[] }) {
  const [open, setOpen] = useState(false);
  const visible = actions.filter((action) => !action.hidden?.(row));
  if (!visible.length) return null;

  return (
    <div className="relative flex justify-end">
      <button
        aria-label="Row actions"
        onClick={() => setOpen(!open)}
        className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700"
      >
        <MoreHorizontal size={16} />
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-20 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-pop dark:border-ink-700 dark:bg-ink-900">
            {visible.map((action) => (
              <button
                key={action.label}
                onClick={() => {
                  action.onSelect(row);
                  setOpen(false);
                }}
                className={cn(
                  "block w-full px-4 py-2 text-left text-sm hover:bg-canvas dark:hover:bg-ink-700/50",
                  action.destructive ? "text-brand-red" : "text-ink-700 dark:text-ink-100",
                )}
              >
                {action.label}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

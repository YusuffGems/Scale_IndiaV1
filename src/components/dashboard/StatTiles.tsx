"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export interface Tile {
  label: string;
  value: number | string;
  href?: string;
  accent: string;
  note?: string;
}

export function StatTiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {tiles.map((tile) => {
        const body = (
          <div className="stat-tile group h-full">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-300">{tile.label}</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-900 dark:text-white">{tile.value}</p>
            {tile.note ? <p className="mt-1 text-[11px] text-ink-300">{tile.note}</p> : null}
            <span className={cn("absolute inset-x-0 bottom-0 h-1", tile.accent)} />
          </div>
        );
        return tile.href ? (
          <Link key={tile.label} href={tile.href} className="block transition-transform hover:-translate-y-0.5">
            {body}
          </Link>
        ) : (
          <div key={tile.label}>{body}</div>
        );
      })}
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-ink-100/70 dark:bg-ink-700/50", className)} />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="mb-1 h-10 w-10 rounded-full border-2 border-dashed border-brand-blue/40" />
      <h3 className="font-display text-sm font-semibold text-ink-900 dark:text-white">{title}</h3>
      <p className="max-w-sm text-xs text-ink-500 dark:text-ink-300">{message}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

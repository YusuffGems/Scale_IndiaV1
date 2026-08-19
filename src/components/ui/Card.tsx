import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-surface/90 shadow-card backdrop-blur-sm",
        "dark:border-ink-700 dark:bg-ink-900/70",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 dark:border-ink-700">
      <div>
        <h2 className="font-display text-base font-semibold tracking-tight text-ink-900 dark:text-white">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-300">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

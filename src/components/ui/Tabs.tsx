"use client";

import { cn } from "@/lib/utils/cn";

interface TabsProps {
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
}

export function Tabs({ tabs, active, onChange }: TabsProps) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-line dark:border-ink-700" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            "-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
            active === tab.key
              ? "border-brand-blue text-brand-blue"
              : "border-transparent text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white",
          )}
        >
          {tab.label}
          {tab.count !== undefined ? <span className="ml-1.5 text-xs text-ink-300">{tab.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils/cn";

const TONES: Record<string, string> = {
  Active: "bg-brand-green/15 text-[#4b7a1f]",
  Published: "bg-brand-green/15 text-[#4b7a1f]",
  Pass: "bg-brand-green/15 text-[#4b7a1f]",
  Present: "bg-brand-green/15 text-[#4b7a1f]",
  Approved: "bg-brand-teal/15 text-[#0b6b60]",
  Completed: "bg-brand-teal/15 text-[#0b6b60]",
  Today: "bg-brand-blue/15 text-brand-blueDark",
  Ongoing: "bg-brand-blue/15 text-brand-blueDark",
  Upcoming: "bg-brand-blueSoft text-brand-blueDark",
  Review: "bg-brand-yellow/25 text-[#8a6b00]",
  Draft: "bg-ink-100 text-ink-700",
  Pending: "bg-brand-yellow/25 text-[#8a6b00]",
  Postponed: "bg-brand-orange/20 text-[#9a5008]",
  Incomplete: "bg-brand-orange/20 text-[#9a5008]",
  Locked: "bg-ink-900/10 text-ink-900",
  Archived: "bg-ink-100 text-ink-500",
  Inactive: "bg-ink-100 text-ink-500",
  Absent: "bg-brand-red/15 text-[#a72c14]",
  Fail: "bg-brand-red/15 text-[#a72c14]",
};

export function Badge({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        TONES[value] ?? "bg-ink-100 text-ink-700",
        "dark:bg-ink-700/60 dark:text-ink-100",
        className,
      )}
    >
      {value}
    </span>
  );
}

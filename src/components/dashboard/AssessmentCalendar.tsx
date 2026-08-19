"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, eachDayOfInterval, endOfMonth, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { parseDay } from "@/lib/utils/date";
import type { Batch, Holiday } from "@/types";
import { cn } from "@/lib/utils/cn";

const STATUS_DOT: Record<string, string> = {
  Today: "bg-brand-blue",
  Ongoing: "bg-brand-blue",
  Upcoming: "bg-brand-teal",
  Completed: "bg-brand-green",
  Postponed: "bg-brand-orange",
  Locked: "bg-ink-500",
};

export function AssessmentCalendar({ batches, holidays }: { batches: Batch[]; holidays: Holiday[] }) {
  const router = useRouter();
  const [cursor, setCursor] = useState(new Date());

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
  });

  const eventsOn = (day: Date) => batches.filter((batch) => {
    const date = parseDay(batch.assessmentDate);
    return date ? isSameDay(date, day) : false;
  });
  const holidayOn = (day: Date) => holidays.find((h) => {
    const date = parseDay(h.date);
    return date ? isSameDay(date, day) : false;
  });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-sm font-semibold text-ink-900 dark:text-white">{format(cursor, "MMMM yyyy")}</p>
        <div className="flex gap-1">
          <button onClick={() => setCursor(addMonths(cursor, -1))} className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700" aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setCursor(new Date())} className="rounded-lg px-2.5 text-xs text-brand-blue hover:bg-canvas">Today</button>
          <button onClick={() => setCursor(addMonths(cursor, 1))} className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700" aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-ink-300">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day}>{day}</div>)}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const events = eventsOn(day);
          const holiday = holidayOn(day);
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-[70px] rounded-lg border border-line p-1.5 text-left dark:border-ink-700",
                !isSameMonth(day, cursor) && "opacity-40",
                isSameDay(day, new Date()) && "border-brand-blue bg-brand-blueSoft/60 dark:bg-ink-700/40",
                holiday && "bg-brand-yellow/10",
              )}
            >
              <p className="text-[11px] font-semibold text-ink-700 dark:text-ink-100">{format(day, "d")}</p>
              {holiday ? <p className="truncate text-[9px] text-[#8a6b00]">{holiday.title}</p> : null}
              {events.slice(0, 2).map((batch) => (
                <button
                  key={batch.id}
                  onClick={() => router.push(`/batches/${batch.id}`)}
                  className="mt-0.5 flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-[9px] hover:bg-canvas dark:hover:bg-ink-700"
                >
                  <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[batch.status] ?? "bg-ink-300")} />
                  <span className="truncate text-ink-700 dark:text-ink-100">{batch.batchCode}</span>
                </button>
              ))}
              {events.length > 2 ? <p className="px-1 text-[9px] text-ink-300">+{events.length - 2} more</p> : null}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-ink-500">
        {Object.entries(STATUS_DOT).map(([label, colour]) => (
          <span key={label} className="flex items-center gap-1">
            <span className={cn("h-2 w-2 rounded-full", colour)} /> {label}
          </span>
        ))}
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand-yellow" /> Holiday</span>
      </div>
    </div>
  );
}

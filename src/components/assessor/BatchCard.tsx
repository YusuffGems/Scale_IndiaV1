"use client";

import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { pretty } from "@/lib/utils/date";
import type { Batch, QualificationPack } from "@/types";

interface Props {
  batch: Batch;
  qp?: QualificationPack;
  assessmentId: string;
  assessmentType: string;
  candidateCount: number;
  actionLabel: string;
  onOpen: () => void;
}

/** Large, touch-friendly batch card for the assessor dashboard. */
export function BatchCard({ batch, qp, assessmentId, assessmentType, candidateCount, actionLabel, onOpen }: Props) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-card dark:border-ink-700 dark:bg-ink-900/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold text-ink-900 dark:text-white">{batch.batchCode}</p>
          <p className="font-mono text-[11px] text-ink-500">{assessmentId}</p>
        </div>
        <Badge value={batch.status} />
      </div>

      <dl className="mt-3 space-y-1.5 text-xs">
        {[
          ["Training Partner", batch.trainingPartner],
          ["Training Centre", batch.centreName],
          ["Job Role", batch.jobRole ?? qp?.name ?? "—"],
          ["QP Code", qp?.code ?? "—"],
          ["Assessment Type", assessmentType],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-ink-500">{label}</dt>
            <dd className="text-right font-medium text-ink-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-ink-500">
        <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {pretty(batch.assessmentDate)}</span>
        <span className="inline-flex items-center gap-1"><Clock size={12} /> {batch.startTime} - {batch.endTime}</span>
        <span className="inline-flex items-center gap-1"><Users size={12} /> {candidateCount} candidates</span>
        <span className="inline-flex items-center gap-1"><MapPin size={12} /> {batch.district}</span>
      </div>

      <Button className="mt-4 w-full" size="lg" onClick={onOpen}>{actionLabel}</Button>
    </article>
  );
}

"use client";

import { pretty } from "@/lib/utils/date";
import type { Batch, QualificationPack, User } from "@/types";

interface Props {
  batch: Batch;
  qp?: QualificationPack;
  assessor: User | null;
  assessmentId: string;
  assessmentType: string;
  total: number;
  eligible: number;
}

/** Read-only batch facts shown before the field workflow begins. */
export function BatchFacts({ batch, qp, assessor, assessmentId, assessmentType, total, eligible }: Props) {
  const facts: [string, string][] = [
    ["Batch ID", batch.batchCode],
    ["Assessment ID", assessmentId],
    ["Training Partner", batch.trainingPartner],
    ["Training Centre", batch.centreName],
    ["Centre Address", batch.centreAddress],
    ["Scheme", batch.scheme],
    ["Job Role", batch.jobRole ?? qp?.name ?? "—"],
    ["QP Code", qp?.code ?? "—"],
    ["Assessment Date", pretty(batch.assessmentDate)],
    ["Assessment Time", `${batch.startTime} - ${batch.endTime}`],
    ["Total Candidates", String(total)],
    ["Eligible Candidates", String(eligible)],
    ["Assessment Type", assessmentType],
    ["Assessor Name", assessor ? `${assessor.firstName} ${assessor.lastName}` : "—"],
    ["Assessor ID", assessor?.assessorCode ?? "—"],
  ];

  return (
    <dl className="divide-y divide-line rounded-2xl border border-line bg-surface text-sm dark:divide-ink-700 dark:border-ink-700 dark:bg-ink-900/70">
      {facts.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 px-4 py-2.5">
          <dt className="text-xs text-ink-500">{label}</dt>
          <dd className="text-right font-medium text-ink-900 dark:text-white">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

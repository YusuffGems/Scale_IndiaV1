"use client";

import type { Batch, QualificationPack } from "@/types";

interface Props {
  batch: Batch;
  qp?: QualificationPack;
  candidateCount: number;
  assessmentId: string;
}

/** Read-only panel: everything the system fills in from the imported batch. */
export function BatchAutoFill({ batch, qp, candidateCount, assessmentId }: Props) {
  const facts: [string, string][] = [
    ["Assessment ID", assessmentId],
    ["Qualification pack", qp ? `${qp.name} (${qp.code})` : "Unmapped"],
    ["Centre", batch.centreName],
    ["Training partner", batch.trainingPartner],
    ["District", batch.district],
    ["State", batch.state],
    ["Scheme", batch.scheme],
    ["Candidate count", String(candidateCount)],
  ];

  return (
    <div className="mt-4 grid gap-3 rounded-xl bg-canvas p-4 text-sm sm:grid-cols-3 dark:bg-ink-900/60">
      {facts.map(([label, value]) => (
        <div key={label}>
          <p className="text-[11px] uppercase tracking-wide text-ink-500">{label}</p>
          <p className="font-medium text-ink-900 dark:text-white">{value}</p>
        </div>
      ))}
    </div>
  );
}

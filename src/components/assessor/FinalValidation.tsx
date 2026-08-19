"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, Lock, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { checklistReady, type ChecklistSection } from "@/lib/services/fieldwork.service";
import type { BlockingIssue } from "@/lib/services/candidateAssessment.service";

interface Props {
  sections: ChecklistSection[];
  issues: BlockingIssue[];
  batchCode: string;
  assessmentId: string;
  candidateCount: number;
  onGoTo: (issue: BlockingIssue) => void;
  onLock: () => void;
}

/** Final validation and the irreversible lock. */
export function FinalValidation({ sections, issues, batchCode, assessmentId, candidateCount, onGoTo, onLock }: Props) {
  const [confirm, setConfirm] = useState(false);
  const ready = checklistReady(sections) && issues.length === 0;

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <section key={section.title}>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-500">{section.title}</p>
          <ul className="space-y-1.5">
            {section.items.map((item) => (
              <li key={item.label} className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm dark:border-ink-700">
                {item.done ? <CheckCircle2 size={15} className="text-[#4b7a1f]" /> : <CircleAlert size={15} className="text-brand-red" />}
                <span className={item.done ? "text-ink-900 dark:text-white" : "text-ink-500"}>{item.label}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {issues.length ? (
        <div className="rounded-2xl bg-brand-red/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#a72c14]"><TriangleAlert size={16} /> Cannot submit</p>
          <ul className="mt-2 space-y-1.5">
            {issues.slice(0, 10).map((issue, index) => (
              <li key={`${issue.candidateId}-${index}`}>
                <button onClick={() => onGoTo(issue)} className="w-full rounded-lg bg-surface px-3 py-2 text-left text-xs dark:bg-ink-900/70">
                  <span className="font-mono text-ink-500">{issue.candidateCode}</span>
                  <span className="ml-2 text-ink-900 dark:text-white">{issue.detail}</span>
                  <span className="ml-2 text-brand-blue">Go to</span>
                </button>
              </li>
            ))}
            {issues.length > 10 ? <li className="px-1 text-xs text-[#a72c14]">and {issues.length - 10} more</li> : null}
          </ul>
        </div>
      ) : null}

      <div className="rounded-2xl border border-line p-4 text-sm dark:border-ink-700">
        <p className="text-[11px] uppercase tracking-wide text-ink-500">Final submission</p>
        <p className="mt-1 text-ink-900 dark:text-white">Batch {batchCode}</p>
        <p className="font-mono text-xs text-ink-500">{assessmentId}</p>
        <p className="mt-1 text-xs text-ink-500">{candidateCount} candidates · {ready ? "Ready" : "Incomplete"}</p>
      </div>

      <Button className="w-full" size="lg" disabled={!ready} onClick={() => setConfirm(true)}>
        <Lock size={17} /> Submit and lock
      </Button>

      <ConfirmDialog
        open={confirm}
        title="Final confirmation"
        message="After locking, assessment data cannot be modified by the assessor."
        confirmLabel="Confirm and lock"
        destructive
        onCancel={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); onLock(); }}
      />
    </div>
  );
}

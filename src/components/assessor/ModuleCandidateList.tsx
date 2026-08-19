"use client";

import { useState } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { MODULE_LABELS, moduleDone, moduleProgress, type ModuleKey } from "@/lib/services/candidateAssessment.service";
import type { Candidate } from "@/types";

interface Props {
  module: ModuleKey;
  candidates: Candidate[];
  qpCode: string;
  qpName: string;
  batchCode: string;
  onOpen: (candidate: Candidate) => void;
  onBack: () => void;
}

const tick = (done: boolean) => (done ? "✓" : "—");

/** The complete batch candidate list, shown inside a module. */
export function ModuleCandidateList({ module, candidates, qpCode, qpName, batchCode, onOpen, onBack }: Props) {
  const [query, setQuery] = useState("");
  const progress = moduleProgress(candidates, module);
  const term = query.trim().toLowerCase();
  const rows = candidates.filter((candidate) =>
    !term || candidate.candidateCode.toLowerCase().includes(term) || candidate.name.toLowerCase().includes(term));

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-xs text-brand-blue"><ChevronLeft size={14} /> Batch assessment</button>

      <div>
        <p className="font-display text-lg font-bold uppercase tracking-wide text-ink-900 dark:text-white">{MODULE_LABELS[module]}</p>
        <p className="text-xs text-ink-500">Batch {batchCode} · {qpCode} · {qpName}</p>
        <p className="mt-2 text-sm font-semibold text-ink-900 dark:text-white">{progress.done} / {progress.total} completed</p>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-3 text-ink-300" />
        <Input className="[&_input]:pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidate ID or name" />
      </div>

      <ul className="space-y-2">
        {rows.map((candidate, index) => {
          const done = moduleDone(candidate, module);
          const absent = candidate.attendance === "Absent";
          return (
            <li key={candidate.id} className="rounded-2xl border border-line bg-surface p-4 dark:border-ink-700 dark:bg-ink-900/70">
              <p className="font-mono text-[11px] text-ink-500">
                {String(index + 1).padStart(2, "0")} · {candidate.candidateCode}
              </p>
              <p className="font-medium text-ink-900 dark:text-white">{candidate.name}</p>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-500">
                <span>Photo {tick(Boolean(candidate.fieldPhoto))}</span>
                <span>Proof {tick(Boolean(candidate.fieldProof))}</span>
                <span>Attendance {candidate.attendance === "Present" ? "✓" : absent ? "Absent" : "—"}</span>
              </div>

              <p className="mt-1 text-xs text-ink-500">
                {MODULE_LABELS[module].split(" ")[0]}: <span className="font-medium text-ink-900 dark:text-white">
                  {absent ? "Skipped (absent)" : done ? "Completed" : "Pending"}
                </span>
              </p>

              <Button className="mt-3 w-full" size="lg" variant={done ? "outline" : "primary"} onClick={() => onOpen(candidate)}>
                {absent ? "View" : done ? "Review" : `Start ${MODULE_LABELS[module].split(" ")[0].toLowerCase()}`}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

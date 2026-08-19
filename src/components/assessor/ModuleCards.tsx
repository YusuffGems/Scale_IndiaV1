"use client";

import { CheckCircle2, ChevronRight, Lock } from "lucide-react";
import { MODULE_LABELS, moduleProgress, type ModuleKey } from "@/lib/services/candidateAssessment.service";
import { cn } from "@/lib/utils/cn";
import type { Candidate } from "@/types";

interface Props {
  modules: ModuleKey[];
  candidates: Candidate[];
  finalReady: boolean;
  onOpen: (module: ModuleKey) => void;
  onFinal: () => void;
}

/** Theory, Practical and Final Submission as the three batch cards. */
export function ModuleCards({ modules, candidates, finalReady, onOpen, onFinal }: Props) {
  return (
    <div className="space-y-3">
      {modules.map((module) => {
        const progress = moduleProgress(candidates, module);
        return (
          <button
            key={module}
            onClick={() => onOpen(module)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border bg-surface px-4 py-5 text-left dark:bg-ink-900/70",
              progress.complete ? "border-brand-green/60" : "border-line dark:border-ink-700",
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="font-display text-base font-bold uppercase tracking-wide text-ink-900 dark:text-white">
                  {MODULE_LABELS[module]}
                </span>
                {progress.complete ? <CheckCircle2 size={16} className="text-[#4b7a1f]" /> : null}
              </span>
              <span className="mt-1 block text-sm text-ink-500">{progress.total} candidates</span>
              <span className="block font-display text-lg font-bold text-ink-900 dark:text-white">
                {progress.done} / {progress.total} completed
              </span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-canvas dark:bg-ink-700">
                <span className="block h-full bg-brand-green transition-all"
                  style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
              </span>
            </span>
            <ChevronRight size={18} className="text-ink-300" />
          </button>
        );
      })}

      <button
        onClick={() => finalReady && onFinal()}
        disabled={!finalReady}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl border px-4 py-5 text-left",
          finalReady
            ? "border-brand-blue bg-brand-blueSoft dark:border-ink-700 dark:bg-ink-700/40"
            : "border-line bg-surface opacity-60 dark:border-ink-700 dark:bg-ink-900/70",
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="font-display text-base font-bold uppercase tracking-wide text-ink-900 dark:text-white">
            Final Submission
          </span>
          <span className="mt-1 block text-sm text-ink-500">
            {finalReady ? "All modules complete — ready to submit" : "Locked until every module is complete"}
          </span>
        </span>
        {finalReady ? <ChevronRight size={18} className="text-brand-blue" /> : <Lock size={16} className="text-ink-300" />}
      </button>
    </div>
  );
}

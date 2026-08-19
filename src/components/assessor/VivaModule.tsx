"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import type { Candidate, Question } from "@/types";

interface Props {
  candidate: Candidate;
  questions: Question[];
  maxMarks: number;
  onComplete: (marks: number) => boolean;
}

/** Viva is recorded separately from theory and practical. */
export function VivaModule({ candidate, questions, maxMarks, onComplete }: Props) {
  const [marks, setMarks] = useState<string>(candidate.vivaMarks != null ? String(candidate.vivaMarks) : "");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-surface p-4 dark:border-ink-700 dark:bg-ink-900/70">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Viva questions</p>
        <ol className="mt-2 space-y-1.5 text-sm text-ink-900 dark:text-white">
          {questions.map((question, index) => (
            <li key={question.id} className="flex gap-2">
              <span className="font-mono text-xs text-ink-300">{index + 1}</span>
              <span>{question.text}</span>
            </li>
          ))}
        </ol>
      </div>

      <Input
        label={`Marks obtained (maximum ${maxMarks})`} type="number" min={0} max={maxMarks}
        value={marks} error={error ?? undefined}
        onChange={(e) => { setMarks(e.target.value); setError(null); }}
      />
      <Textarea label="Viva remarks" placeholder="Optional notes on the candidate's responses" />

      <Button
        className="w-full" size="lg"
        disabled={candidate.vivaStatus === "Completed"}
        onClick={() => {
          const value = Number(marks);
          if (!onComplete(value)) setError(`Enter marks between 0 and ${maxMarks}.`);
        }}
      >
        {candidate.vivaStatus === "Completed" ? "Viva completed ✓" : "Complete viva"}
      </Button>
    </div>
  );
}

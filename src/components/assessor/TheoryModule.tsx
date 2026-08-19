"use client";

import { useEffect, useState } from "react";
import { Check, ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/utils/cn";
import { theoryProgress } from "@/lib/services/candidateAssessment.service";
import type { Candidate, Question } from "@/types";

interface Props {
  candidate: Candidate;
  questions: Question[];
  qpCode: string;
  qpName: string;
  startAt?: number;
  onAnswer: (questionId: string, value: string[]) => void;
  onComplete: () => void;
}

/**
 * One question at a time. The assessor records the candidate's response only —
 * correct answers, keys, solutions and scores are never rendered here.
 */
export function TheoryModule({ candidate, questions, qpCode, qpName, startAt = 0, onAnswer, onComplete }: Props) {
  const [index, setIndex] = useState(startAt);
  const [warn, setWarn] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [summary, setSummary] = useState(false);

  const answers = candidate.theoryAnswers ?? {};
  const progress = theoryProgress(candidate, questions);

  useEffect(() => {
    if (saving !== "saving") return;
    const timer = window.setTimeout(() => setSaving("saved"), 400);
    return () => window.clearTimeout(timer);
  }, [saving]);

  if (questions.length === 0) {
    return <p className="rounded-xl border border-line px-4 py-6 text-center text-sm text-ink-500 dark:border-ink-700">No theory questions are configured for this qualification pack.</p>;
  }

  const question = questions[Math.min(index, questions.length - 1)];
  const given = answers[question.id] ?? [];
  const answered = given.length > 0;
  const multi = question.type === "MultiSelect" || question.type === "Sequence" || question.type === "Match";
  const written = question.type === "Descriptive" || question.type === "FillBlank";
  const last = index === questions.length - 1;

  const record = (value: string[]) => {
    onAnswer(question.id, value);
    setWarn(false);
    setSaving("saving");
  };

  /** A single-choice answer moves to the next question on its own. */
  const choose = (key: string) => {
    if (multi) return record(given.includes(key) ? given.filter((k) => k !== key) : [...given, key]);
    record([key]);
    if (!last) window.setTimeout(() => setIndex((current) => Math.min(questions.length - 1, current + 1)), 320);
  };

  if (summary) {
    return (
      <div className="space-y-4">
        <button onClick={() => setSummary(false)} className="inline-flex items-center gap-1 text-xs text-brand-blue"><ChevronLeft size={14} /> Back to questions</button>
        <div className="rounded-2xl border border-line bg-surface p-5 dark:border-ink-700 dark:bg-ink-900/70">
          <p className="font-display text-base font-bold uppercase tracking-wide text-ink-900 dark:text-white">Theory summary</p>
          <dl className="mt-3 space-y-2 text-sm">
            {[
              ["Candidate", candidate.name],
              ["Candidate ID", candidate.candidateCode],
              ["QP", `${qpCode} · ${qpName}`],
              ["Total questions", String(progress.total)],
              ["Answered", `${progress.answered} / ${progress.total}`],
              ["Unanswered", String(progress.remaining)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-ink-500">{label}</dt>
                <dd className="text-right font-medium text-ink-900 dark:text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Button className="w-full" size="lg" disabled={progress.remaining > 0 || candidate.theoryStatus === "Completed"} onClick={onComplete}>
          {candidate.theoryStatus === "Completed" ? "Theory completed ✓" : "Complete theory"}
        </Button>
        {progress.remaining > 0 ? (
          <p className="text-xs text-ink-500">{progress.remaining} question(s) still unanswered. Theory cannot be completed until all are answered.</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-ink-500">Question {index + 1} / {questions.length}</span>
        <span className="text-ink-500">Answered {progress.answered} / {progress.total}</span>
      </div>

      <div className="grid grid-cols-8 gap-1.5">
        {questions.map((item, position) => {
          const isAnswered = (answers[item.id] ?? []).length > 0;
          return (
            <button
              key={item.id}
              onClick={() => { setIndex(position); setWarn(false); }}
              className={cn(
                "h-8 rounded-lg text-[11px] font-semibold transition-colors",
                position === index && "ring-2 ring-brand-blue",
                isAnswered ? "bg-brand-green/20 text-[#4b7a1f]" : "border border-line text-ink-300 dark:border-ink-700",
              )}
            >
              {position + 1}{isAnswered ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4 dark:border-ink-700 dark:bg-ink-900/70">
        <p className="mb-1 font-mono text-[11px] text-ink-300">{qpCode} · {question.code}</p>
        <p className="text-base font-medium text-ink-900 dark:text-white">{question.text}</p>

        {written ? (
          <Textarea className="mt-4" label="Candidate response" value={given[0] ?? ""}
            onChange={(e) => record(e.target.value ? [e.target.value] : [])} />
        ) : (
          <div className="mt-4 grid gap-2">
            {question.options.map((option) => (
              <button
                key={option.key}
                onClick={() => choose(option.key)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm",
                  given.includes(option.key)
                    ? "border-brand-blue bg-brand-blueSoft text-brand-blueDark dark:bg-ink-700 dark:text-white"
                    : "border-line dark:border-ink-700",
                )}
              >
                <span className="font-mono text-xs text-ink-500">{option.key}</span>
                <span>{option.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className={cn("flex items-center gap-1", answered ? "text-[#4b7a1f]" : "text-ink-300")}>
          {answered ? <><Check size={13} /> Answer selected</> : "No answer selected yet"}
        </span>
        <span className="flex items-center gap-1 text-ink-500">
          {saving === "saving" ? <><Loader2 size={12} className="animate-spin" /> Saving…</>
            : saving === "saved" ? <><Check size={12} /> Saved</> : null}
        </span>
      </div>

      {warn ? (
        <p className="rounded-lg bg-brand-red/10 px-3 py-2 text-xs text-[#a72c14]">Please select an answer before continuing.</p>
      ) : null}

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="lg" onClick={() => { setIndex(Math.max(0, index - 1)); setWarn(false); }} disabled={index === 0}>
          <ChevronLeft size={15} /> Previous
        </Button>
        <Button
          size="lg"
          onClick={() => {
            if (!answered) return setWarn(true);
            if (last) return setSummary(true);
            setIndex(index + 1);
            setWarn(false);
          }}
        >
          {last ? "Complete theory" : "Next question"}
        </Button>
      </div>

      <p className="rounded-lg bg-canvas px-3 py-2 text-[11px] text-ink-500 dark:bg-ink-700/40">
        Selecting an option moves to the next question automatically. Use Previous to go back and change a response.
        Correct answers are never shown on this screen.
      </p>
    </div>
  );
}

"use client";

import { Badge } from "@/components/ui/Badge";
import type { Question, QuestionBank } from "@/types";

/** Shows the paper the way a candidate will see it, before publishing. */
export function QuestionPreview({ bank, questions }: { bank: QuestionBank; questions: Question[] }) {
  const theory = questions.filter((q) => q.section === "Theory");
  const practical = questions.filter((q) => q.section === "Practical");

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-2xl border border-line bg-white p-6 dark:border-ink-700 dark:bg-ink-900">
        <header className="mb-5 border-b border-line pb-4 text-center dark:border-ink-700">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-blue">SCALE INDIA</p>
          <h2 className="mt-1 font-display text-xl font-bold text-ink-900 dark:text-white">{bank.name}</h2>
          <p className="mt-1 text-xs text-ink-500">
            {bank.version} · {bank.language} · {bank.durationMinutes} minutes · {bank.totalMarks} marks · pass {bank.passingMarks}
          </p>
        </header>

        <Section title="Section A · Theory" questions={theory} />
        {practical.length ? <Section title="Section B · Practical" questions={practical} offset={theory.length} /> : null}
      </div>
    </div>
  );
}

function Section({ title, questions, offset = 0 }: { title: string; questions: Question[]; offset?: number }) {
  if (!questions.length) return null;
  return (
    <section className="mb-6">
      <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-700 dark:text-ink-100">{title}</h3>
      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.id} className="rounded-xl border border-line p-4 dark:border-ink-700">
            <div className="mb-2 flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-ink-900 dark:text-white">
                <span className="mr-2 font-mono text-ink-300">{offset + index + 1}.</span>
                <span dangerouslySetInnerHTML={{ __html: question.text }} />
              </p>
              <span className="shrink-0 text-xs text-ink-500">{question.marks} marks</span>
            </div>
            {question.options.length ? (
              <div className="grid gap-1.5 pl-6 sm:grid-cols-2">
                {question.options.map((option) => (
                  <label key={option.key} className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-300">
                    <span className="grid h-6 w-6 place-items-center rounded-full border border-line text-[11px] font-semibold">{option.key}</span>
                    {option.text}
                  </label>
                ))}
              </div>
            ) : (
              <p className="pl-6 text-xs italic text-ink-300">Assessor observation · marks entered on the practical screen</p>
            )}
            <div className="mt-2 flex gap-2 pl-6">
              <Badge value={question.difficulty} />
              <Badge value={question.type} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

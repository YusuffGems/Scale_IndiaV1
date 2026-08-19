"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { generateQuestionSet } from "@/lib/services/questionBank.service";
import { repo } from "@/lib/services/repositories";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { useRefresh } from "@/hooks/useCollection";
import type { GenerationMode, Question, QuestionBank } from "@/types";

const MODES: { value: GenerationMode; label: string }[] = [
  { value: "Random", label: "Random questions" },
  { value: "Fixed", label: "Fixed order" },
  { value: "SectionWise", label: "Section-wise" },
  { value: "DifficultyWise", label: "Difficulty-wise" },
  { value: "Blueprint", label: "Blueprint based" },
];

export function GeneratePaperPanel({ bank, onGenerated }: { bank: QuestionBank; onGenerated: () => void }) {
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const refresh = useRefresh();
  const [mode, setMode] = useState<GenerationMode>("Random");
  const [count, setCount] = useState(30);
  const [difficulty, setDifficulty] = useState<Question["difficulty"]>("Medium");
  const [section, setSection] = useState<Question["section"]>("Theory");
  const [preview, setPreview] = useState<Question[]>([]);

  const blueprint = repo.blueprints.where((b) => b.qpId === bank.qpId)[0];

  const build = () => {
    const set = generateQuestionSet({ bankId: bank.id, mode, count, blueprint, difficulty, section });
    setPreview(set);
    if (!set.length) toast("No questions matched those rules", "error");
  };

  const savePaper = () => {
    const qp = repo.qps.find(bank.qpId);
    const existing = repo.questionPapers.where((p) => p.qpId === bank.qpId).length;
    const created = repo.questionPapers.create({
      name: `${bank.name} · ${mode} set`,
      code: `${qp?.code ?? "QP"}-V${existing + 1}`,
      qpId: bank.qpId,
      questionBankId: bank.id,
      nosIds: [],
      theoryQuestions: preview.filter((q) => q.section === "Theory").length,
      practicalQuestions: preview.filter((q) => q.section === "Practical").length,
      marks: preview.reduce((sum, q) => sum + q.marks, 0),
      passPercentage: Math.round((bank.passingMarks / Math.max(1, bank.totalMarks)) * 100),
      durationMinutes: bank.durationMinutes,
      language: bank.language,
      stage: "Draft",
    }, user?.email);
    toast(`${created.code} created as a draft paper`);
    refresh();
    onGenerated();
  };

  return (
    <Card>
      <CardHeader title="Generate a question paper" subtitle="Build a paper from this bank using selection rules" />
      <CardBody className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          <Select label="Generation mode" value={mode} onChange={(e) => setMode(e.target.value as GenerationMode)} options={MODES.map((m) => ({ value: m.value, label: m.label }))} />
          <Input label="Question count" type="number" value={count} onChange={(e) => setCount(Number(e.target.value))} disabled={mode === "Blueprint"} />
          <Select label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Question["difficulty"])} disabled={mode !== "DifficultyWise"}
            options={["Easy", "Medium", "Hard"].map((d) => ({ value: d, label: d }))} />
          <Select label="Section" value={section} onChange={(e) => setSection(e.target.value as Question["section"])} disabled={mode !== "SectionWise"}
            options={["Theory", "Practical"].map((s) => ({ value: s, label: s }))} />
        </div>

        {mode === "Blueprint" ? (
          <p className="rounded-lg bg-brand-blueSoft px-3 py-2 text-xs text-brand-blueDark">
            {blueprint ? `Using blueprint "${blueprint.name}" - ${blueprint.totalQuestions} questions, randomisation ${blueprint.randomise ? "on" : "off"}.` : "No blueprint exists for this qualification pack yet. Create one under Assessment Blueprints."}
          </p>
        ) : null}

        <div className="flex gap-2">
          <Button onClick={build}>Build set</Button>
          <Button variant="outline" disabled={!preview.length} onClick={savePaper}>Save as draft paper</Button>
        </div>

        {preview.length ? (
          <div className="max-h-80 overflow-auto rounded-xl border border-line dark:border-ink-700">
            <table className="w-full text-xs">
              <thead className="bg-canvas text-left dark:bg-ink-900">
                <tr className="text-[10px] uppercase tracking-wide text-ink-500">
                  <th className="px-3 py-2">SL</th><th className="px-3 py-2">Code</th><th className="px-3 py-2">Question</th>
                  <th className="px-3 py-2">Section</th><th className="px-3 py-2">Marks</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((question, index) => (
                  <tr key={question.id} className="border-t border-line dark:border-ink-700">
                    <td className="px-3 py-2 font-mono text-ink-300">{index + 1}</td>
                    <td className="px-3 py-2 font-mono">{question.code}</td>
                    <td className="max-w-md truncate px-3 py-2">{question.text.replace(/<[^>]+>/g, "")}</td>
                    <td className="px-3 py-2">{question.section}</td>
                    <td className="px-3 py-2">{question.marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}

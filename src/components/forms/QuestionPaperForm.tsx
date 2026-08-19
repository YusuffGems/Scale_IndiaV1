"use client";

import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Field";
import { FileDrop } from "@/components/ui/FileDrop";
import { repo } from "@/lib/services/repositories";
import { banksFor } from "@/lib/services/questionBank.service";
import type { QuestionPaper } from "@/types";

type Draft = Omit<QuestionPaper, "id" | "createdAt" | "updatedAt">;

const EMPTY: Draft = {
  name: "", code: "", qpId: "", nosIds: [], theoryQuestions: 30, practicalQuestions: 5,
  marks: 100, passPercentage: 50, durationMinutes: 120, language: "English", stage: "Draft",
};

interface Props {
  open: boolean;
  initial?: QuestionPaper | null;
  onClose: () => void;
  onSave: (value: Draft) => void;
}

export function QuestionPaperForm({ open, initial, onClose, onSave }: Props) {
  const [form, setForm] = useState<Draft>({ ...EMPTY, ...(initial ?? {}) });
  const qps = repo.qps.all();
  const nosList = useMemo(() => repo.nos.where((n) => n.qpId === form.qpId), [form.qpId]);
  const banks = useMemo(() => banksFor(form.qpId), [form.qpId]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  /** Code follows QP Code + version, for example LSS/Q2301CF-V1. */
  const syncCode = (qpId: string) => {
    const qp = qps.find((q) => q.id === qpId);
    const existing = repo.questionPapers.where((p) => p.qpId === qpId).length;
    setForm((prev) => ({ ...prev, qpId, code: qp ? `${qp.code}-V${existing + 1}` : prev.code }));
  };

  return (
    <Modal
      open={open}
      title={initial ? "Edit question paper" : "Add question paper"}
      subtitle="The paper code is generated from the qualification pack code and its version."
      onClose={onClose}
      width="lg"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={() => onSave(form)}>Save paper</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Question paper name" required value={form.name} onChange={(e) => set("name", e.target.value)} />
        <Select label="Qualification pack" required value={form.qpId} placeholder="Select a pack"
          onChange={(e) => syncCode(e.target.value)}
          options={qps.map((q) => ({ value: q.id, label: `${q.name} (${q.code})` }))} />
        <Input label="Question paper code" value={form.code} onChange={(e) => set("code", e.target.value)} hint="Auto-filled as QP code + version" />
        <Select label="Question bank" value={form.questionBankId ?? ""} placeholder="Not linked"
          onChange={(e) => set("questionBankId", e.target.value)}
          options={banks.map((b) => ({ value: b.id, label: `${b.name} ${b.version} (${b.status})` }))} />
        <Input label="Theory questions" type="number" value={form.theoryQuestions} onChange={(e) => set("theoryQuestions", Number(e.target.value))} />
        <Input label="Practical questions" type="number" value={form.practicalQuestions} onChange={(e) => set("practicalQuestions", Number(e.target.value))} />
        <Input label="Total marks" type="number" value={form.marks} onChange={(e) => set("marks", Number(e.target.value))} />
        <Input label="Pass percentage" type="number" value={form.passPercentage} onChange={(e) => set("passPercentage", Number(e.target.value))} />
        <Input label="Duration (minutes)" type="number" value={form.durationMinutes} onChange={(e) => set("durationMinutes", Number(e.target.value))} />
        <Select label="Language" value={form.language} onChange={(e) => set("language", e.target.value)}
          options={["English", "Tamil", "Hindi", "Telugu", "Kannada", "Bengali"].map((l) => ({ value: l, label: l }))} />
      </div>

      <div className="mt-4">
        <Label>NOS mapping</Label>
        <div className="grid gap-1.5 rounded-xl border border-line p-3 sm:grid-cols-2 dark:border-ink-700">
          {nosList.length === 0 ? (
            <p className="text-xs text-ink-500">Select a qualification pack to see its NOS.</p>
          ) : (
            nosList.map((nos) => (
              <label key={nos.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-line text-brand-blue"
                  checked={form.nosIds.includes(nos.id)}
                  onChange={() => set("nosIds", form.nosIds.includes(nos.id) ? form.nosIds.filter((id) => id !== nos.id) : [...form.nosIds, nos.id])}
                />
                <span className="truncate">{nos.code} · {nos.name}</span>
              </label>
            ))
          )}
        </div>
      </div>

      <div className="mt-4">
        <Label>Upload paper file</Label>
        <FileDrop accept=".pdf,.xlsx,.json" hint={form.sourceFile ? `Stored as ${form.sourceFile}` : "PDF, Excel or JSON"} onFiles={(files) => set("sourceFile", files[0].name)} />
      </div>
    </Modal>
  );
}

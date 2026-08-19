"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { repo } from "@/lib/services/repositories";
import { nextVersion } from "@/lib/services/questionBank.service";
import { useAuthStore } from "@/store/authStore";
import { recordAudit } from "@/lib/services/audit.service";
import type { QuestionBank } from "@/types";

type Draft = Omit<QuestionBank, "id" | "createdAt" | "updatedAt">;

const EMPTY: Draft = {
  qpId: "", name: "", version: "V1", language: "English", totalMarks: 100, passingMarks: 50,
  theoryQuestions: 30, practicalQuestions: 5, durationMinutes: 120, description: "", status: "Draft", changeLog: [],
};

export function QuestionBankForm({ open, initial, onClose, onSaved }: {
  open: boolean;
  initial?: QuestionBank | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const user = useAuthStore((s) => s.user);
  const qps = repo.qps.all();
  const [form, setForm] = useState<Draft>({ ...EMPTY, ...(initial ?? {}) });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const pickQp = (qpId: string) => {
    const qp = qps.find((q) => q.id === qpId);
    setForm((prev) => ({
      ...prev,
      qpId,
      version: initial ? prev.version : nextVersion(qpId),
      name: prev.name || (qp ? `${qp.name} Question Bank` : ""),
    }));
  };

  const save = () => {
    if (!form.qpId || !form.name.trim()) return;
    if (initial) repo.questionBanks.update(initial.id, form, user?.email);
    else repo.questionBanks.create({ ...form, changeLog: [{ version: form.version, at: new Date().toISOString(), by: user?.email ?? "system", note: "Bank created" }] }, user?.email);
    recordAudit({ actor: user, action: initial ? "Updated question bank" : "Created question bank", module: "question-bank", detail: `${form.name} ${form.version}` });
    onSaved();
  };

  return (
    <Modal
      open={open}
      title={initial ? "Edit question bank" : "Add question bank"}
      subtitle="A bank is tied to one qualification pack and one version."
      onClose={onClose}
      width="lg"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save bank</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Qualification pack" required value={form.qpId} placeholder="Select a pack" onChange={(e) => pickQp(e.target.value)}
          options={qps.map((q) => ({ value: q.id, label: `${q.name} (${q.code})` }))} />
        <Input label="Question bank name" required value={form.name} onChange={(e) => set("name", e.target.value)} />
        <Input label="Version" value={form.version} onChange={(e) => set("version", e.target.value)} hint="Suggested from existing versions" />
        <Select label="Language" value={form.language} onChange={(e) => set("language", e.target.value)}
          options={["English", "Tamil", "Hindi", "Telugu", "Kannada", "Bengali"].map((l) => ({ value: l, label: l }))} />
        <Input label="Total marks" type="number" value={form.totalMarks} onChange={(e) => set("totalMarks", Number(e.target.value))} />
        <Input label="Passing marks" type="number" value={form.passingMarks} onChange={(e) => set("passingMarks", Number(e.target.value))} />
        <Input label="Theory questions" type="number" value={form.theoryQuestions} onChange={(e) => set("theoryQuestions", Number(e.target.value))} />
        <Input label="Practical questions" type="number" value={form.practicalQuestions} onChange={(e) => set("practicalQuestions", Number(e.target.value))} />
        <Input label="Duration (minutes)" type="number" value={form.durationMinutes} onChange={(e) => set("durationMinutes", Number(e.target.value))} />
        <Select label="Status" value={form.status} onChange={(e) => set("status", e.target.value as Draft["status"])}
          options={["Draft", "Active", "Archived"].map((s) => ({ value: s, label: s }))} />
        <Textarea label="Description" className="sm:col-span-2" value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>
    </Modal>
  );
}

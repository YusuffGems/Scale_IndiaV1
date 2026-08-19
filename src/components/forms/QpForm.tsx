"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { FileDrop } from "@/components/ui/FileDrop";
import type { QualificationPack } from "@/types";

const EMPTY: Omit<QualificationPack, "id" | "createdAt" | "updatedAt"> = {
  name: "", code: "", type: "Qualification Pack", version: "1.0", revisionDate: "",
  nsqfLevel: 4, toolsRequired: "", description: "", status: "Active",
};

interface Props {
  open: boolean;
  initial?: QualificationPack | null;
  onClose: () => void;
  onSave: (value: Omit<QualificationPack, "id" | "createdAt" | "updatedAt">) => void;
}

export function QpForm({ open, initial, onClose, onSave }: Props) {
  const [form, setForm] = useState({ ...EMPTY, ...(initial ?? {}) });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Enter the qualification pack name";
    if (!form.code.trim()) next.code = "Enter the qualification pack code";
    if (!form.version.trim()) next.version = "Enter the revised version number";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSave(form);
  };

  return (
    <Modal
      open={open}
      title={initial ? "Edit qualification pack" : "Add qualification pack"}
      subtitle="Details here drive question banks, papers and batch scheduling."
      onClose={onClose}
      width="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit}>{initial ? "Save changes" : "Add pack"}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Qualification pack name" required value={form.name} error={errors.name} onChange={(e) => set("name", e.target.value)} />
        <Input label="Qualification pack code" required value={form.code} error={errors.code} placeholder="LSS/Q2301" onChange={(e) => set("code", e.target.value)} />
        <Input label="Qualification pack type" value={form.type} onChange={(e) => set("type", e.target.value)} />
        <Input label="Revised version number" required value={form.version} error={errors.version} onChange={(e) => set("version", e.target.value)} />
        <Input label="Revision date" type="date" value={form.revisionDate} onChange={(e) => set("revisionDate", e.target.value)} />
        <Select
          label="NSQF level"
          value={String(form.nsqfLevel)}
          onChange={(e) => set("nsqfLevel", Number(e.target.value))}
          options={[1, 2, 3, 4, 5, 6, 7].map((level) => ({ value: String(level), label: `Level ${level}` }))}
        />
        <Select
          label="Status"
          value={form.status}
          onChange={(e) => set("status", e.target.value as QualificationPack["status"])}
          options={["Active", "Inactive", "Draft", "Archived"].map((s) => ({ value: s, label: s }))}
        />
        <Input label="Tools required" className="sm:col-span-2" value={form.toolsRequired} onChange={(e) => set("toolsRequired", e.target.value)} placeholder="Cutting knife, board, scale" />
        <Textarea label="Description" className="sm:col-span-2" value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Structured practical assessment plan</p>
        <FileDrop
          accept=".pdf"
          hint={form.assessmentPlanFile ? `Stored as ${form.assessmentPlanFile}` : "PDF only. It is stored as assessment_plan.pdf."}
          onFiles={() => set("assessmentPlanFile", "assessment_plan.pdf")}
        />
      </div>
    </Modal>
  );
}

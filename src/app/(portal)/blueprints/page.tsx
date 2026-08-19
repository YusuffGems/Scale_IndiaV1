"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Label, Select } from "@/components/ui/Field";
import { Checkbox } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { useToastStore } from "@/store/toastStore";
import type { Column } from "@/components/table/types";
import type { Blueprint } from "@/types";

type Draft = Omit<Blueprint, "id" | "createdAt" | "updatedAt">;

const EMPTY: Draft = {
  qpId: "", name: "", totalQuestions: 40, theoryMarks: 60, practicalMarks: 40,
  sections: [{ name: "Section A", count: 20, marks: 30 }, { name: "Section B", count: 20, marks: 30 }],
  difficultyMix: { Easy: 30, Medium: 50, Hard: 20 }, mandatoryQuestionIds: [], randomise: true,
};

export default function BlueprintPage() {
  const { rows, loading } = useCollection<Blueprint>(() => repo.blueprints.all());
  const qps = useCollection(() => repo.qps.all()).rows;
  const refresh = useRefresh();
  const toast = useToastStore((s) => s.push);
  const [form, setForm] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Blueprint | null>(null);

  const qpCode = (id: string) => qps.find((q) => q.id === id)?.code ?? "—";

  const columns: Column<Blueprint>[] = [
    { key: "name", header: "Blueprint", value: (r) => r.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "qp", header: "QP Code", value: (r) => qpCode(r.qpId), cell: (r) => <span className="font-mono text-xs">{qpCode(r.qpId)}</span> },
    { key: "total", header: "Questions", value: (r) => r.totalQuestions, align: "right" },
    { key: "theory", header: "Theory Marks", value: (r) => r.theoryMarks, align: "right" },
    { key: "practical", header: "Practical Marks", value: (r) => r.practicalMarks, align: "right" },
    { key: "mix", header: "Difficulty Mix", value: (r) => `E${r.difficultyMix.Easy} / M${r.difficultyMix.Medium} / H${r.difficultyMix.Hard}` },
    { key: "random", header: "Randomised", value: (r) => (r.randomise ? "Yes" : "No") },
  ];

  const save = () => {
    if (!form?.qpId || !form.name.trim()) return toast("Name and qualification pack are required", "error");
    if (editingId) repo.blueprints.update(editingId, form);
    else repo.blueprints.create(form);
    toast("Blueprint saved");
    setForm(null);
    setEditingId(null);
    refresh();
  };

  const setSection = (index: number, patch: Partial<Draft["sections"][number]>) => {
    if (!form) return;
    const sections = [...form.sections];
    sections[index] = { ...sections[index], ...patch };
    setForm({ ...form, sections });
  };

  return (
    <>
      <PageHeader
        title="Assessment Blueprints"
        description="Distribution rules a qualification pack follows when a paper is generated."
        crumbs={[{ label: "Catalogue" }, { label: "Blueprints" }]}
        actions={<Button onClick={() => { setForm({ ...EMPTY }); setEditingId(null); }}><Plus size={16} /> Add blueprint</Button>}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Assessment Blueprints"
        fileName="assessment_blueprints"
        filters={[{ key: "qp", label: "Qualification pack", options: qps.map((q) => q.code), match: (r, v) => qpCode(r.qpId) === v }]}
        rowActions={[
          { label: "Edit", onSelect: (r) => { setEditingId(r.id); setForm({ ...r }); } },
          { label: "Delete", destructive: true, onSelect: setDeleting },
        ]}
      />

      <Modal
        open={Boolean(form)}
        title={editingId ? "Edit blueprint" : "Add blueprint"}
        onClose={() => { setForm(null); setEditingId(null); }}
        width="lg"
        footer={<><Button variant="outline" onClick={() => { setForm(null); setEditingId(null); }}>Cancel</Button><Button onClick={save}>Save blueprint</Button></>}
      >
        {form ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Blueprint name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Select label="Qualification pack" required value={form.qpId} placeholder="Select a pack"
                onChange={(e) => setForm({ ...form, qpId: e.target.value })}
                options={qps.map((q) => ({ value: q.id, label: `${q.name} (${q.code})` }))} />
              <Input label="Total questions" type="number" value={form.totalQuestions} onChange={(e) => setForm({ ...form, totalQuestions: Number(e.target.value) })} />
              <Input label="Theory marks" type="number" value={form.theoryMarks} onChange={(e) => setForm({ ...form, theoryMarks: Number(e.target.value) })} />
              <Input label="Practical marks" type="number" value={form.practicalMarks} onChange={(e) => setForm({ ...form, practicalMarks: Number(e.target.value) })} />
            </div>

            <div>
              <Label>Section-wise distribution</Label>
              <div className="space-y-2">
                {form.sections.map((section, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2">
                    <input value={section.name} onChange={(e) => setSection(index, { name: e.target.value })}
                      className="h-9 rounded-lg border border-line px-3 text-sm dark:border-ink-700 dark:bg-ink-900" placeholder="Section name" />
                    <input type="number" value={section.count} onChange={(e) => setSection(index, { count: Number(e.target.value) })}
                      className="h-9 rounded-lg border border-line px-3 text-sm dark:border-ink-700 dark:bg-ink-900" placeholder="Questions" />
                    <input type="number" value={section.marks} onChange={(e) => setSection(index, { marks: Number(e.target.value) })}
                      className="h-9 rounded-lg border border-line px-3 text-sm dark:border-ink-700 dark:bg-ink-900" placeholder="Marks" />
                  </div>
                ))}
              </div>
              <Button variant="ghost" size="sm" className="mt-2" onClick={() => setForm({ ...form, sections: [...form.sections, { name: `Section ${form.sections.length + 1}`, count: 10, marks: 10 }] })}>
                Add section
              </Button>
            </div>

            <div>
              <Label>Difficulty distribution (%)</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["Easy", "Medium", "Hard"] as const).map((level) => (
                  <Input key={level} label={level} type="number" value={form.difficultyMix[level]}
                    onChange={(e) => setForm({ ...form, difficultyMix: { ...form.difficultyMix, [level]: Number(e.target.value) } })} />
                ))}
              </div>
            </div>

            <Checkbox label="Randomise question order for each candidate" checked={form.randomise} onChange={(e) => setForm({ ...form, randomise: e.target.checked })} />
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this blueprint?"
        message={`${deleting?.name ?? ""} will no longer be available for paper generation.`}
        confirmLabel="Delete blueprint"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (deleting) repo.blueprints.remove(deleting.id); setDeleting(null); refresh(); }}
      />
    </>
  );
}

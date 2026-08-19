"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { QuestionPaperForm } from "@/components/forms/QuestionPaperForm";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";
import { notify } from "@/lib/services/notification.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import type { Column } from "@/components/table/types";
import type { QualificationPack, QuestionPaper, QuestionPaperStage } from "@/types";

const NEXT_STAGE: Record<QuestionPaperStage, QuestionPaperStage | null> = {
  Draft: "Review", Review: "Approved", Approved: "Published", Published: "Archived", Archived: null,
};

export default function QuestionPaperPage() {
  const { rows, loading } = useCollection<QuestionPaper>(() => repo.questionPapers.all());
  const qps = useCollection<QualificationPack>(() => repo.qps.all()).rows;
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionPaper | null>(null);
  const [deleting, setDeleting] = useState<QuestionPaper | null>(null);

  const qpCode = (id: string) => qps.find((q) => q.id === id)?.code ?? "—";

  const columns: Column<QuestionPaper>[] = [
    { key: "qpCode", header: "QP Code", value: (r) => qpCode(r.qpId), cell: (r) => <span className="font-mono text-xs">{qpCode(r.qpId)}</span> },
    { key: "paper", header: "Question Paper", value: (r) => r.name, cell: (r) => (
      <div>
        <p className="font-medium">{r.name}</p>
        <p className="font-mono text-[11px] text-ink-500">{r.code}</p>
      </div>
    ) },
    { key: "language", header: "Language", value: (r) => r.language },
    { key: "marks", header: "Marks", value: (r) => r.marks, align: "right" },
    { key: "questions", header: "Questions", value: (r) => r.theoryQuestions + r.practicalQuestions, align: "right" },
    { key: "duration", header: "Duration", value: (r) => r.durationMinutes, cell: (r) => `${r.durationMinutes} min`, hidden: true },
    { key: "stage", header: "Status", value: (r) => r.stage, cell: (r) => <Badge value={r.stage} /> },
  ];

  const advance = (paper: QuestionPaper) => {
    const next = NEXT_STAGE[paper.stage];
    if (!next) return toast("Archived papers cannot move further", "error");
    repo.questionPapers.update(paper.id, { stage: next });
    recordAudit({ actor: user, action: `Moved paper to ${next}`, module: "question-paper", entityId: paper.id, detail: paper.code });
    notify("Question Paper Updated", `${paper.code} is now ${next}`, next === "Published" ? "success" : "info");
    toast(`${paper.code} moved to ${next}`);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="Question Papers"
        description="Papers belong to one qualification pack and only reach candidates once published."
        crumbs={[{ label: "Catalogue" }, { label: "Question Papers" }]}
        actions={can(user, "question-paper", "create") ? <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Add question paper</Button> : null}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Question Papers"
        fileName="question_papers"
        filters={[
          { key: "stage", label: "Publishing stage", options: ["Draft", "Review", "Approved", "Published", "Archived"], match: (r, v) => r.stage === v },
          { key: "qp", label: "Qualification pack", options: qps.map((q) => q.code), match: (r, v) => qpCode(r.qpId) === v },
          { key: "language", label: "Language", options: Array.from(new Set(rows.map((r) => r.language))), match: (r, v) => r.language === v },
        ]}
        rowActions={[
          { label: "Move to next stage", onSelect: advance, hidden: () => !can(user, "question-paper", "approve") },
          { label: "Edit", onSelect: (r) => { setEditing(r); setFormOpen(true); }, hidden: () => !can(user, "question-paper", "edit") },
          { label: "Delete", destructive: true, onSelect: setDeleting, hidden: () => !can(user, "question-paper", "delete") },
        ]}
      />

      {formOpen ? (
        <QuestionPaperForm
          key={editing?.id ?? "new"}
          open={formOpen}
          initial={editing}
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSave={(value) => {
            if (editing) repo.questionPapers.update(editing.id, value);
            else repo.questionPapers.create(value);
            recordAudit({ actor: user, action: editing ? "Updated question paper" : "Created question paper", module: "question-paper", detail: value.code });
            toast(`${value.code} saved`);
            setFormOpen(false);
            setEditing(null);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this question paper?"
        message={`${deleting?.code ?? ""} will be removed. Batches already using it keep their recorded results.`}
        confirmLabel="Delete paper"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) repo.questionPapers.remove(deleting.id);
          setDeleting(null);
          refresh();
          toast("Question paper deleted", "error");
        }}
      />
    </>
  );
}

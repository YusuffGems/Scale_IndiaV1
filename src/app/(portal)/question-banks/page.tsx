"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { QuestionBankForm } from "@/components/forms/QuestionBankForm";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { activateBank, questionsOf } from "@/lib/services/questionBank.service";
import { recordAudit } from "@/lib/services/audit.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { QualificationPack, QuestionBank } from "@/types";

export default function QuestionBankListPage() {
  const router = useRouter();
  const { rows, loading } = useCollection<QuestionBank>(() => repo.questionBanks.all());
  const qps = useCollection<QualificationPack>(() => repo.qps.all()).rows;
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionBank | null>(null);
  const [deleting, setDeleting] = useState<QuestionBank | null>(null);

  const qpCode = (id: string) => qps.find((q) => q.id === id)?.code ?? "—";

  const columns: Column<QuestionBank>[] = [
    { key: "qpCode", header: "QP Code", value: (r) => qpCode(r.qpId), cell: (r) => <span className="font-mono text-xs">{qpCode(r.qpId)}</span> },
    { key: "name", header: "Question Bank", value: (r) => r.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "version", header: "Version", value: (r) => r.version },
    { key: "language", header: "Language", value: (r) => r.language },
    { key: "questions", header: "Questions", value: (r) => questionsOf(r.id).length, align: "right" },
    { key: "marks", header: "Total Marks", value: (r) => r.totalMarks, align: "right" },
    { key: "passing", header: "Passing Marks", value: (r) => r.passingMarks, align: "right", hidden: true },
    { key: "updated", header: "Updated", value: (r) => r.updatedAt, cell: (r) => pretty(r.updatedAt) },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="QP Question Banks"
        description="Every qualification pack keeps its own versioned bank. One version stays active; earlier versions remain for audit."
        crumbs={[{ label: "Catalogue" }, { label: "Question Banks" }]}
        actions={can(user, "question-bank", "create") ? <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Add question bank</Button> : null}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Question Banks"
        fileName="question_banks"
        onRowClick={(r) => router.push(`/question-banks/${r.id}`)}
        filters={[
          { key: "status", label: "Status", options: ["Draft", "Active", "Archived"], match: (r, v) => r.status === v },
          { key: "qp", label: "Qualification pack", options: qps.map((q) => q.code), match: (r, v) => qpCode(r.qpId) === v },
          { key: "language", label: "Language", options: Array.from(new Set(rows.map((r) => r.language))), match: (r, v) => r.language === v },
        ]}
        rowActions={[
          { label: "Open bank", onSelect: (r) => router.push(`/question-banks/${r.id}`) },
          { label: "Make this version active", onSelect: (r) => { activateBank(r.id, user?.email); recordAudit({ actor: user, action: "Activated question bank", module: "question-bank", entityId: r.id, detail: `${r.name} ${r.version}` }); toast(`${r.version} is now active`); refresh(); }, hidden: () => !can(user, "question-bank", "approve") },
          { label: "Edit", onSelect: (r) => { setEditing(r); setFormOpen(true); }, hidden: () => !can(user, "question-bank", "edit") },
          { label: "Delete", destructive: true, onSelect: setDeleting, hidden: () => !can(user, "question-bank", "delete") },
        ]}
      />

      {formOpen ? (
        <QuestionBankForm
          key={editing?.id ?? "new"}
          open={formOpen}
          initial={editing}
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSaved={() => { setFormOpen(false); setEditing(null); refresh(); }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this question bank?"
        message={`${deleting?.name ?? ""} ${deleting?.version ?? ""} and its questions will be removed. Archived versions are usually kept for audit.`}
        confirmLabel="Delete bank"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            questionsOf(deleting.id).forEach((q) => repo.questions.remove(q.id));
            repo.questionBanks.remove(deleting.id);
            toast("Question bank deleted", "error");
          }
          setDeleting(null);
          refresh();
        }}
      />
    </>
  );
}

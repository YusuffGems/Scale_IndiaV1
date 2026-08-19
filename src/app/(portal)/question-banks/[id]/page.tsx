"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/table/DataTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { QuestionForm } from "@/components/questions/QuestionForm";
import { QuestionImportPanel } from "@/components/questions/QuestionImportPanel";
import { QuestionPreview } from "@/components/questions/QuestionPreview";
import { GeneratePaperPanel } from "@/components/questions/GeneratePaperPanel";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { activateBank, logChange, questionsOf } from "@/lib/services/questionBank.service";
import { recordAudit } from "@/lib/services/audit.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { prettyDateTime } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Question } from "@/types";

export default function QuestionBankDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);

  const bank = useCollection(() => (repo.questionBanks.find(id) ? [repo.questionBanks.find(id)!] : []), [id]).rows[0];
  const { rows: questions, loading } = useCollection<Question>(() => questionsOf(id), [id]);

  const [tab, setTab] = useState("questions");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [deleting, setDeleting] = useState<Question | null>(null);

  const nextCode = useMemo(() => `Q${String(questions.length + 1).padStart(3, "0")}`, [questions.length]);

  if (!bank) {
    return <PageHeader title="Question bank not found" description="It may have been deleted. Go back to the bank list." crumbs={[{ label: "Question Banks", href: "/question-banks" }]} />;
  }

  const columns: Column<Question>[] = [
    { key: "code", header: "Code", value: (r) => r.code, cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "text", header: "Question", value: (r) => r.text.replace(/<[^>]+>/g, ""), cell: (r) => <span className="line-clamp-2 max-w-md" dangerouslySetInnerHTML={{ __html: r.text }} /> },
    { key: "type", header: "Type", value: (r) => r.type },
    { key: "section", header: "Section", value: (r) => r.section },
    { key: "difficulty", header: "Difficulty", value: (r) => r.difficulty, cell: (r) => <Badge value={r.difficulty} /> },
    { key: "marks", header: "Marks", value: (r) => r.marks, align: "right" },
    { key: "answer", header: "Answer", value: (r) => r.correctAnswer.join(", "), hidden: true },
  ];

  return (
    <>
      <PageHeader
        title={bank.name}
        description={bank.description}
        crumbs={[{ label: "Catalogue" }, { label: "Question Banks", href: "/question-banks" }, { label: `${bank.version}` }]}
        actions={
          <>
            <Badge value={bank.status} />
            {bank.status !== "Active" ? (
              <Button variant="outline" onClick={() => { activateBank(bank.id, user?.email); toast(`${bank.version} is now active`); refresh(); }}>
                Make this version active
              </Button>
            ) : null}
            <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Add question</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Questions", questions.length],
          ["Theory", questions.filter((q) => q.section === "Theory").length],
          ["Practical", questions.filter((q) => q.section === "Practical").length],
          ["Marks in bank", questions.reduce((sum, q) => sum + q.marks, 0)],
          ["Passing marks", bank.passingMarks],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-xl border border-line bg-surface px-4 py-3 dark:border-ink-700 dark:bg-ink-900/70">
            <p className="text-[11px] uppercase tracking-wide text-ink-500">{label as string}</p>
            <p className="font-display text-xl font-bold text-ink-900 dark:text-white">{value as number}</p>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <Tabs
          tabs={[
            { key: "questions", label: "Questions", count: questions.length },
            { key: "import", label: "Import & bulk upload" },
            { key: "preview", label: "Preview" },
            { key: "generate", label: "Generate paper" },
            { key: "history", label: "Version history", count: bank.changeLog.length },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === "questions" ? (
        <DataTable
          rows={questions}
          columns={columns}
          rowId={(r) => r.id}
          loading={loading}
          title={`${bank.name} ${bank.version}`}
          fileName={`question_bank_${bank.version}`}
          filters={[
            { key: "section", label: "Section", options: ["Theory", "Practical"], match: (r, v) => r.section === v },
            { key: "difficulty", label: "Difficulty", options: ["Easy", "Medium", "Hard"], match: (r, v) => r.difficulty === v },
            { key: "type", label: "Type", options: Array.from(new Set(questions.map((q) => q.type))), match: (r, v) => r.type === v },
          ]}
          rowActions={[
            { label: "Edit", onSelect: (r) => { setEditing(r); setFormOpen(true); } },
            { label: "Delete", destructive: true, onSelect: setDeleting },
          ]}
          bulkActions={[
            { label: "Delete selected", destructive: true, onSelect: (rows) => { repo.questions.removeMany(rows.map((r) => r.id)); toast(`${rows.length} questions deleted`, "error"); refresh(); } },
          ]}
        />
      ) : null}

      {tab === "import" ? (
        <Card>
          <CardHeader title="Drag and drop import" subtitle="TXT, DOC, DOCX, PDF, Excel, CSV, JSON and XML are parsed into questions" />
          <CardBody>
            <QuestionImportPanel
              existingCodes={questions.map((q) => q.code)}
              onImport={(parsed) => {
                parsed.forEach((question) => repo.questions.create({ ...question, bankId: bank.id }, user?.email));
                logChange(bank.id, `${parsed.length} questions imported`, user?.email ?? "system");
                recordAudit({ actor: user, action: "Imported questions", module: "question-bank", entityId: bank.id, detail: `${parsed.length} questions` });
                toast(`${parsed.length} questions imported`);
                refresh();
              }}
            />
          </CardBody>
        </Card>
      ) : null}

      {tab === "preview" ? <QuestionPreview bank={bank} questions={questions} /> : null}

      {tab === "generate" ? (
        <GeneratePaperPanel bank={bank} onGenerated={() => router.push("/question-papers")} />
      ) : null}

      {tab === "history" ? (
        <Card>
          <CardHeader title="Version history" subtitle="Who changed what, and when" />
          <CardBody className="space-y-3">
            {bank.changeLog.length === 0 ? (
              <p className="text-sm text-ink-500">No changes recorded yet for this version.</p>
            ) : (
              [...bank.changeLog].reverse().map((entry, index) => (
                <div key={index} className="flex gap-3 border-l-2 border-brand-blue/40 pl-4">
                  <div>
                    <p className="text-sm font-medium text-ink-900 dark:text-white">{entry.note}</p>
                    <p className="text-xs text-ink-500">{entry.version} · {entry.by} · {prettyDateTime(entry.at)}</p>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      ) : null}

      {formOpen ? (
        <QuestionForm
          key={editing?.id ?? "new"}
          open={formOpen}
          bankId={bank.id}
          initial={editing}
          nextCode={nextCode}
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSave={(value) => {
            if (editing) repo.questions.update(editing.id, value, user?.email);
            else repo.questions.create(value, user?.email);
            logChange(bank.id, editing ? `Question ${value.code} edited` : `Question ${value.code} added`, user?.email ?? "system");
            toast(`${value.code} saved`);
            setFormOpen(false);
            setEditing(null);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this question?"
        message={`${deleting?.code ?? ""} will be removed from this bank version.`}
        confirmLabel="Delete question"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) repo.questions.remove(deleting.id);
          setDeleting(null);
          refresh();
          toast("Question deleted", "error");
        }}
      />
    </>
  );
}

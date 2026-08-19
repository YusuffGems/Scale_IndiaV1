"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { QpForm } from "@/components/forms/QpForm";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";
import { notify } from "@/lib/services/notification.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { QualificationPack } from "@/types";

export default function QualificationPackPage() {
  const { rows, loading } = useCollection<QualificationPack>(() => repo.qps.all());
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [editing, setEditing] = useState<QualificationPack | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<QualificationPack | null>(null);

  const columns: Column<QualificationPack>[] = [
    { key: "name", header: "QP Name", value: (r) => r.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "code", header: "QP Code", value: (r) => r.code, cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "type", header: "Type", value: (r) => r.type },
    { key: "nsqf", header: "NSQF Level", value: (r) => r.nsqfLevel },
    { key: "version", header: "Version", value: (r) => r.version },
    { key: "created", header: "Created", value: (r) => r.createdAt, cell: (r) => pretty(r.createdAt) },
    { key: "updated", header: "Updated", value: (r) => r.updatedAt, cell: (r) => pretty(r.updatedAt), hidden: true },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  const save = (value: Omit<QualificationPack, "id" | "createdAt" | "updatedAt">) => {
    if (editing) {
      repo.qps.update(editing.id, value);
      recordAudit({ actor: user, action: "Updated qualification pack", module: "qp", entityId: editing.id, detail: value.code });
      notify("QP Updated", `${value.code} was updated`);
      toast(`${value.code} updated`);
    } else {
      const created = repo.qps.create(value);
      recordAudit({ actor: user, action: "Created qualification pack", module: "qp", entityId: created.id, detail: value.code });
      toast(`${value.code} added`);
    }
    setFormOpen(false);
    setEditing(null);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="Qualification Packs"
        description="The catalogue every question bank, question paper and batch is mapped to."
        crumbs={[{ label: "Catalogue" }, { label: "Qualification Packs" }]}
        actions={
          can(user, "qp", "create") ? (
            <Button onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus size={16} /> Add qualification pack
            </Button>
          ) : null
        }
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Qualification Packs"
        fileName="qualification_packs"
        filters={[
          { key: "status", label: "Status", options: ["Active", "Inactive", "Draft", "Archived"], match: (r, v) => r.status === v },
          { key: "nsqf", label: "NSQF level", options: ["3", "4", "5", "6"], match: (r, v) => String(r.nsqfLevel) === v },
        ]}
        rowActions={[
          { label: "View assessment plan", onSelect: (r) => toast(r.assessmentPlanFile ? `Opening ${r.assessmentPlanFile}` : "No assessment plan uploaded yet", r.assessmentPlanFile ? "info" : "error") },
          { label: "Edit", onSelect: (r) => { setEditing(r); setFormOpen(true); }, hidden: () => !can(user, "qp", "edit") },
          { label: "Delete", destructive: true, onSelect: setDeleting, hidden: () => !can(user, "qp", "delete") },
        ]}
        bulkActions={[
          { label: "Mark inactive", onSelect: (selected) => { selected.forEach((r) => repo.qps.update(r.id, { status: "Inactive" })); refresh(); toast(`${selected.length} packs set to inactive`); } },
        ]}
      />

      {formOpen ? (
        <QpForm key={editing?.id ?? "new"} open={formOpen} initial={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={save} />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this qualification pack?"
        message={`${deleting?.name ?? ""} will be removed. Linked NOS, banks and papers stay in place but lose their mapping.`}
        confirmLabel="Delete pack"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            repo.qps.remove(deleting.id);
            recordAudit({ actor: user, action: "Deleted qualification pack", module: "qp", entityId: deleting.id, detail: deleting.code });
            toast(`${deleting.code} deleted`, "error");
          }
          setDeleting(null);
          refresh();
        }}
      />
    </>
  );
}

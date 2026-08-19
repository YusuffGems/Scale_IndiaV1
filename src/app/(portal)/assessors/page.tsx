"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserForm } from "@/components/forms/UserForm";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import { prettyDateTime } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { QualificationPack, User } from "@/types";

export default function AssessorPage() {
  const { rows, loading } = useCollection<User>(() => repo.users.where((u) => u.role === "ASSESSOR"));
  const qps = useCollection<QualificationPack>(() => repo.qps.all()).rows;
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const packs = (row: User) => (row.allowAllQps ? "All packs" : row.qpIds.map((id) => qps.find((q) => q.id === id)?.code ?? "").filter(Boolean).join(", ") || "None");

  const columns: Column<User>[] = [
    { key: "assessorCode", header: "Assessor ID", value: (r) => r.assessorCode ?? "", cell: (r) => <span className="font-mono text-xs">{r.assessorCode}</span> },
    { key: "name", header: "Name", value: (r) => `${r.firstName} ${r.lastName}`, cell: (r) => <span className="font-medium">{r.firstName} {r.lastName}</span> },
    { key: "mobile", header: "Mobile", value: (r) => r.mobile },
    { key: "email", header: "Email", value: (r) => r.email },
    { key: "client", header: "Client", value: (r) => r.client },
    { key: "qps", header: "Assigned QPs", value: packs },
    { key: "lastLogin", header: "Last Login", value: (r) => r.lastLoginAt ?? "", cell: (r) => (r.lastLoginAt ? prettyDateTime(r.lastLoginAt) : "Never") },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  const setStatus = (row: User, status: User["status"]) => {
    repo.users.update(row.id, { status });
    recordAudit({ actor: user, action: `Set assessor ${status.toLowerCase()}`, module: "assessor", entityId: row.id, detail: row.assessorCode ?? row.email });
    toast(`${row.firstName} is now ${status.toLowerCase()}`);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="Assessors"
        description="Assessor accounts, their client, and the qualification packs they can assess."
        crumbs={[{ label: "People" }, { label: "Assessors" }]}
        actions={can(user, "assessor", "create") ? <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Generate new assessor</Button> : null}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Assessors"
        fileName="assessors"
        filters={[
          { key: "status", label: "Status", options: ["Active", "Inactive"], match: (r, v) => r.status === v },
          { key: "client", label: "Client", options: Array.from(new Set(rows.map((r) => r.client))), match: (r, v) => r.client === v },
        ]}
        rowActions={[
          { label: "View profile", onSelect: (r) => { setEditing(r); setFormOpen(true); } },
          { label: "Edit", onSelect: (r) => { setEditing(r); setFormOpen(true); }, hidden: () => !can(user, "assessor", "edit") },
          { label: "Reset password", onSelect: (r) => { repo.users.update(r.id, { password: "Assessor@2026" }); toast(`Password reset for ${r.assessorCode}`); refresh(); }, hidden: () => !can(user, "assessor", "edit") },
          { label: "Activate", onSelect: (r) => setStatus(r, "Active"), hidden: (r) => r.status === "Active" },
          { label: "Deactivate", onSelect: (r) => setStatus(r, "Inactive"), hidden: (r) => r.status !== "Active" },
          { label: "Delete", destructive: true, onSelect: setDeleting, hidden: () => !can(user, "assessor", "delete") },
        ]}
      />

      {formOpen ? (
        <UserForm
          key={editing?.id ?? "new"}
          open={formOpen}
          initial={editing}
          lockRole="ASSESSOR"
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSave={(value) => {
            if (editing) repo.users.update(editing.id, value);
            else repo.users.create(value);
            recordAudit({ actor: user, action: editing ? "Updated assessor" : "Created assessor", module: "assessor", detail: value.assessorCode ?? value.email });
            toast(`${value.firstName} saved`);
            setFormOpen(false);
            setEditing(null);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this assessor?"
        message={`${deleting?.firstName ?? ""} will lose portal access. Batches already assigned stay recorded against them.`}
        confirmLabel="Delete assessor"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (deleting) repo.users.remove(deleting.id); setDeleting(null); refresh(); toast("Assessor deleted", "error"); }}
      />
    </>
  );
}

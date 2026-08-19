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
import type { User } from "@/types";

export default function UsersPage() {
  const { rows, loading } = useCollection<User>(() => repo.users.all());
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const columns: Column<User>[] = [
    { key: "name", header: "Name", value: (r) => `${r.firstName} ${r.lastName}`, cell: (r) => (
      <div>
        <p className="font-medium">{r.firstName} {r.lastName}</p>
        <p className="text-[11px] text-ink-500">{r.email}</p>
      </div>
    ) },
    { key: "username", header: "Username", value: (r) => r.username },
    { key: "role", header: "Role", value: (r) => r.role.replace("_", " ") },
    { key: "client", header: "Client", value: (r) => r.client },
    { key: "permissions", header: "Permissions", value: (r) => (r.role === "SUPER_ADMIN" ? "All" : r.permissions.length), align: "right" },
    { key: "lastLogin", header: "Last Login", value: (r) => r.lastLoginAt ?? "", cell: (r) => (r.lastLoginAt ? prettyDateTime(r.lastLoginAt) : "Never") },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Users & Access"
        description="Create accounts and grant exactly the modules and actions each person needs."
        crumbs={[{ label: "People" }, { label: "Users & Access" }]}
        actions={can(user, "user", "create") ? <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Create user</Button> : null}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Users"
        fileName="portal_users"
        filters={[
          { key: "role", label: "Role", options: ["SUPER_ADMIN", "ADMIN", "ASSESSOR"], match: (r, v) => r.role === v },
          { key: "status", label: "Status", options: ["Active", "Inactive"], match: (r, v) => r.status === v },
        ]}
        rowActions={[
          { label: "Edit access", onSelect: (r) => { setEditing(r); setFormOpen(true); }, hidden: () => !can(user, "user", "edit") },
          { label: "Reset password", onSelect: (r) => { repo.users.update(r.id, { password: "Reset@2026" }); toast(`Password reset for ${r.username}`); refresh(); } },
          { label: "Activate", onSelect: (r) => { repo.users.update(r.id, { status: "Active" }); refresh(); }, hidden: (r) => r.status === "Active" },
          { label: "Deactivate", onSelect: (r) => { repo.users.update(r.id, { status: "Inactive" }); refresh(); }, hidden: (r) => r.status !== "Active" },
          { label: "Delete", destructive: true, onSelect: setDeleting, hidden: (r) => !can(user, "user", "delete") || r.id === user?.id },
        ]}
      />

      {formOpen ? (
        <UserForm
          key={editing?.id ?? "new"}
          open={formOpen}
          initial={editing}
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSave={(value) => {
            if (editing) repo.users.update(editing.id, value);
            else repo.users.create(value);
            recordAudit({ actor: user, action: editing ? "Updated user" : "Created user", module: "user", detail: `${value.username} (${value.role})` });
            toast(`${value.username} saved`);
            setFormOpen(false);
            setEditing(null);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this account?"
        message={`${deleting?.username ?? ""} will lose access immediately.`}
        confirmLabel="Delete account"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (deleting) repo.users.remove(deleting.id); setDeleting(null); refresh(); toast("Account deleted", "error"); }}
      />
    </>
  );
}

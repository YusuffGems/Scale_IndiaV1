"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";
import { notify } from "@/lib/services/notification.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Nos, QualificationPack } from "@/types";

const BLANK = { name: "", code: "", type: "Core" as Nos["type"], description: "", qpId: "", status: "Active" as Nos["status"] };

export default function NosPage() {
  const { rows, loading } = useCollection<Nos>(() => repo.nos.all());
  const qps = useCollection<QualificationPack>(() => repo.qps.all()).rows;
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);

  const [tab, setTab] = useState("list");
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Nos | null>(null);

  const qpName = (id: string) => qps.find((q) => q.id === id)?.name ?? "Unmapped";

  const columns: Column<Nos>[] = [
    { key: "name", header: "NOS Name", value: (r) => r.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: "code", header: "NOS Code", value: (r) => r.code, cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "type", header: "Type", value: (r) => r.type },
    { key: "qp", header: "QP Name", value: (r) => qpName(r.qpId) },
    { key: "created", header: "Created", value: (r) => r.createdAt, cell: (r) => pretty(r.createdAt) },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  const save = () => {
    if (!form) return;
    if (!form.name.trim() || !form.code.trim() || !form.qpId) return toast("Name, code and qualification pack are required", "error");
    if (editingId) {
      repo.nos.update(editingId, form);
      notify("NOS Updated", `${form.code} was updated`);
    } else {
      repo.nos.create(form);
    }
    recordAudit({ actor: user, action: editingId ? "Updated NOS" : "Created NOS", module: "nos", detail: form.code });
    toast(`${form.code} saved`);
    setForm(null);
    setEditingId(null);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="National Occupational Standards"
        description="Each qualification pack carries the NOS its questions and practical activities map to."
        crumbs={[{ label: "Catalogue" }, { label: "NOS" }]}
        actions={can(user, "nos", "create") ? <Button onClick={() => { setForm({ ...BLANK }); setEditingId(null); }}><Plus size={16} /> Add NOS</Button> : null}
      />

      <div className="mb-4">
        <Tabs tabs={[{ key: "list", label: "All NOS", count: rows.length }, { key: "grouped", label: "Grouped by pack", count: qps.length }]} active={tab} onChange={setTab} />
      </div>

      {tab === "list" ? (
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(r) => r.id}
          loading={loading}
          title="National Occupational Standards"
          fileName="nos_list"
          filters={[
            { key: "type", label: "Type", options: ["Core", "Generic", "Elective", "Optional"], match: (r, v) => r.type === v },
            { key: "qp", label: "Qualification pack", options: qps.map((q) => q.name), match: (r, v) => qpName(r.qpId) === v },
          ]}
          rowActions={[
            { label: "Edit", onSelect: (r) => { setEditingId(r.id); setForm({ name: r.name, code: r.code, type: r.type, description: r.description, qpId: r.qpId, status: r.status }); }, hidden: () => !can(user, "nos", "edit") },
            { label: "Delete", destructive: true, onSelect: setDeleting, hidden: () => !can(user, "nos", "delete") },
          ]}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {qps.map((qp) => {
            const children = rows.filter((n) => n.qpId === qp.id);
            return (
              <Card key={qp.id}>
                <CardHeader title={qp.name} subtitle={`${qp.code} · ${children.length} NOS mapped`} />
                <CardBody className="space-y-2 p-4">
                  {children.length === 0 ? (
                    <p className="px-1 text-xs text-ink-500">No NOS mapped yet. Add one to complete this pack.</p>
                  ) : (
                    children.map((nos, index) => (
                      <div key={nos.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2 dark:border-ink-700">
                        <span className="font-mono text-[11px] text-ink-300">{String(index + 1).padStart(2, "0")}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{nos.name}</p>
                          <p className="font-mono text-[11px] text-ink-500">{nos.code}</p>
                        </div>
                        <Badge value={nos.type} />
                      </div>
                    ))
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(form)}
        title={editingId ? "Edit NOS" : "Add NOS"}
        onClose={() => { setForm(null); setEditingId(null); }}
        footer={<><Button variant="outline" onClick={() => { setForm(null); setEditingId(null); }}>Cancel</Button><Button onClick={save}>Save NOS</Button></>}
      >
        {form ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="NOS name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="NOS code" required value={form.code} placeholder="LSS/N2301" onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Nos["type"] })}
              options={["Core", "Generic", "Elective", "Optional"].map((t) => ({ value: t, label: t }))} />
            <Select label="Qualification pack" required value={form.qpId} placeholder="Select a pack"
              onChange={(e) => setForm({ ...form, qpId: e.target.value })}
              options={qps.map((q) => ({ value: q.id, label: `${q.name} (${q.code})` }))} />
            <Textarea label="Description" className="sm:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this NOS?"
        message={`${deleting?.code ?? ""} will be removed from its qualification pack.`}
        confirmLabel="Delete NOS"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) repo.nos.remove(deleting.id);
          setDeleting(null);
          refresh();
          toast("NOS deleted", "error");
        }}
      />
    </>
  );
}

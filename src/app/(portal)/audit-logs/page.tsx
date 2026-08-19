"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { useCollection } from "@/hooks/useCollection";
import { listAudit } from "@/lib/services/audit.service";
import { prettyDateTime } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { AuditLog } from "@/types";

/** Immutable activity trail: who did what, from which device and address. */
export default function AuditLogsPage() {
  const { rows, loading } = useCollection<AuditLog>(() => [...listAudit()].reverse());

  const columns: Column<AuditLog>[] = [
    { key: "at", header: "Timestamp", value: (r) => r.createdAt, cell: (r) => prettyDateTime(r.createdAt) },
    { key: "actor", header: "User", value: (r) => r.actor },
    { key: "role", header: "Role", value: (r) => r.role, cell: (r) => <Badge value={r.role.replace("_", " ")} /> },
    { key: "module", header: "Module", value: (r) => r.module },
    { key: "action", header: "Action", value: (r) => r.action },
    { key: "detail", header: "Detail", value: (r) => r.detail },
    { key: "ip", header: "IP Address", value: (r) => r.ip },
    { key: "device", header: "Device", value: (r) => r.device },
  ];

  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Every sign-in, record change and approval is recorded with the acting user, module, IP address and device."
        crumbs={[{ label: "Insights" }, { label: "Audit Logs" }]}
      />
      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Audit trail"
        fileName="audit_logs"
        emptyMessage="No activity has been recorded on this device yet."
        filters={[
          { key: "role", label: "Role", options: ["SUPER_ADMIN", "ADMIN", "ASSESSOR", "SYSTEM"], match: (r, v) => r.role === v },
          { key: "module", label: "Module", options: Array.from(new Set(rows.map((r) => r.module))), match: (r, v) => r.module === v },
        ]}
      />
    </>
  );
}

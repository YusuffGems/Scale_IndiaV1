"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { repo } from "@/lib/services/repositories";
import { pretty } from "@/lib/utils/date";
import type { Column, RowAction } from "@/components/table/types";
import type { Batch } from "@/types";

interface Props {
  batches: Batch[];
  loading?: boolean;
  title: string;
  fileName: string;
  rowActions?: RowAction<Batch>[];
  toolbarActions?: React.ReactNode;
  emptyMessage?: string;
}

/** One table definition shared by scheduling and the four status views. */
export function BatchTable({ batches, loading, title, fileName, rowActions = [], toolbarActions, emptyMessage }: Props) {
  const router = useRouter();
  const qps = repo.qps.all();
  const users = repo.users.all();

  const qpCode = (id: string) => qps.find((q) => q.id === id)?.code ?? "—";
  const assessorName = (id: string) => {
    const found = users.find((u) => u.id === id);
    return found ? `${found.firstName} ${found.lastName}` : "Unassigned";
  };

  const columns: Column<Batch>[] = [
    { key: "batchCode", header: "Batch ID", value: (r) => r.batchCode, cell: (r) => <span className="font-mono text-xs font-semibold">{r.batchCode}</span> },
    { key: "assessmentId", header: "Assessment ID", value: (r) => r.assessmentId ?? "—", cell: (r) => <span className="font-mono text-xs">{r.assessmentId ?? "—"}</span> },
    { key: "qp", header: "QP Code", value: (r) => qpCode(r.qpId) },
    { key: "type", header: "Assessment Type", value: (r) => r.assessmentType ?? "Theory + Practical", hidden: true },
    { key: "centre", header: "Centre", value: (r) => r.centreName },
    { key: "tp", header: "Training Partner", value: (r) => r.trainingPartner, hidden: true },
    { key: "district", header: "District", value: (r) => r.district },
    { key: "state", header: "State", value: (r) => r.state, hidden: true },
    { key: "scheme", header: "Scheme", value: (r) => r.scheme, hidden: true },
    { key: "assessor", header: "Assessor", value: (r) => assessorName(r.assessorId) },
    { key: "date", header: "Assessment Date", value: (r) => r.assessmentDate, cell: (r) => pretty(r.assessmentDate) },
    { key: "time", header: "Time", value: (r) => `${r.startTime} - ${r.endTime}` },
    { key: "candidates", header: "Candidates", value: (r) => r.candidateCount, align: "right" },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  return (
    <DataTable
      rows={batches}
      columns={columns}
      rowId={(r) => r.id}
      loading={loading}
      title={title}
      fileName={fileName}
      emptyMessage={emptyMessage}
      onRowClick={(r) => router.push(`/batches/${r.id}`)}
      toolbarActions={toolbarActions}
      filters={[
        { key: "status", label: "Status", options: ["Upcoming", "Today", "Ongoing", "Completed", "Postponed", "Locked"], match: (r, v) => r.status === v },
        { key: "qp", label: "Qualification pack", options: qps.map((q) => q.code), match: (r, v) => qpCode(r.qpId) === v },
        { key: "district", label: "District", options: Array.from(new Set(batches.map((b) => b.district))), match: (r, v) => r.district === v },
        { key: "type", label: "Assessment type", options: ["Theory + Practical", "Theory Only", "Practical Only"], match: (r, v) => (r.assessmentType ?? "Theory + Practical") === v },
        { key: "assessor", label: "Assessor", options: Array.from(new Set(batches.map((b) => assessorName(b.assessorId)))), match: (r, v) => assessorName(r.assessorId) === v },
      ]}
      rowActions={[{ label: "Open batch", onSelect: (r) => router.push(`/batches/${r.id}`) }, ...rowActions]}
    />
  );
}

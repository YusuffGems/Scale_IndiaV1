"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { useCollection } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { candidatesOf, listBatches } from "@/lib/services/batch.service";
import { assessmentTypeOf, ensureAssessmentId } from "@/lib/services/fieldwork.service";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Batch } from "@/types";

interface Row extends Batch {
  assessmentRef: string;
  qpName: string;
  qpCode: string;
  assessorName: string;
  imported: number;
  type: string;
}

/** Every batch created by bulk upload, newest first. */
export function UploadedBatches() {
  const router = useRouter();

  const { rows, loading } = useCollection<Row>(() =>
    [...listBatches()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((batch) => {
        const qp = repo.qps.find(batch.qpId);
        const assessor = repo.users.find(batch.assessorId);
        return {
          ...batch,
          assessmentRef: ensureAssessmentId(batch),
          qpName: qp?.name ?? "Unmapped",
          qpCode: qp?.code ?? "—",
          assessorName: assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned",
          imported: candidatesOf(batch.id).length,
          type: assessmentTypeOf(batch),
        };
      }));

  const columns: Column<Row>[] = [
    { key: "batch", header: "Batch ID", value: (r) => r.batchCode, cell: (r) => <span className="font-mono text-xs">{r.batchCode}</span> },
    { key: "assessment", header: "Assessment ID", value: (r) => r.assessmentRef, cell: (r) => <span className="font-mono text-xs">{r.assessmentRef}</span> },
    { key: "batchType", header: "Batch Type", value: (r) => r.batchType },
    { key: "qp", header: "Qualification Pack", value: (r) => r.qpName },
    { key: "qpCode", header: "QP Code", value: (r) => r.qpCode },
    { key: "centre", header: "Centre", value: (r) => r.centreName },
    { key: "tp", header: "Training Partner", value: (r) => r.trainingPartner, hidden: true },
    { key: "district", header: "District", value: (r) => r.district, hidden: true },
    { key: "assessor", header: "Assessor", value: (r) => r.assessorName },
    { key: "imported", header: "Candidates", value: (r) => r.imported, align: "right" },
    { key: "type", header: "Assessment", value: (r) => r.type },
    { key: "date", header: "Assessment Date", value: (r) => r.assessmentDate, cell: (r) => pretty(r.assessmentDate) },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      rowId={(r) => r.id}
      loading={loading}
      title="Uploaded batches"
      fileName="uploaded_batches"
      emptyMessage="Batches appear here as soon as a candidate sheet is imported."
      onRowClick={(r) => router.push(`/batches/${r.id}`)}
      filters={[
        { key: "status", label: "Status", options: ["Today", "Upcoming", "Completed", "Postponed", "Locked"], match: (r, v) => r.status === v },
        { key: "type", label: "Assessment", options: ["Theory + Practical", "Theory Only", "Practical Only"], match: (r, v) => r.type === v },
      ]}
      rowActions={[
        { label: "Open batch", onSelect: (r) => router.push(`/batches/${r.id}`) },
        { label: "Schedule", onSelect: () => router.push("/batches") },
      ]}
    />
  );
}

"use client";

import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { useCollection } from "@/hooks/useCollection";
import { batchesFor, candidatesOf } from "@/lib/services/batch.service";
import { repo } from "@/lib/services/repositories";
import { summariseAttendance } from "@/lib/scoring/attendance";
import { exportAttendanceRegisterExcel, exportAttendanceRegisterPdf } from "@/lib/export/attendanceRegister";
import { printTable } from "@/lib/export/pdf";
import { useAuthStore } from "@/store/authStore";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Batch, Candidate } from "@/types";

interface Row extends Batch {
  qpName: string;
  assessorName: string;
  registered: number;
  present: number;
  absent: number;
  percentage: number;
  signed: boolean;
}

/** Attendance registers are generated per batch with candidate photos pulled from registration. */
export default function AttendancePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const { rows, loading } = useCollection<Row>(() =>
    batchesFor(user).map((batch) => {
      const summary = summariseAttendance(candidatesOf(batch.id));
      const assessor = repo.users.find(batch.assessorId);
      return {
        ...batch,
        qpName: repo.qps.find(batch.qpId)?.name ?? "Unmapped",
        assessorName: assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned",
        registered: summary.registered,
        present: summary.present,
        absent: summary.absent,
        percentage: summary.percentage,
        signed: Boolean(batch.signedAttendanceFile),
      };
    }), [user?.id]);

  const registerFor = (row: Row) => ({
    batch: row,
    qp: repo.qps.find(row.qpId),
    assessorName: row.assessorName,
    candidates: candidatesOf(row.id),
  });

  const columns: Column<Row>[] = [
    { key: "batch", header: "Batch ID", value: (r) => r.batchCode, cell: (r) => <span className="font-mono text-xs">{r.batchCode}</span> },
    { key: "qp", header: "Qualification Pack", value: (r) => r.qpName },
    { key: "centre", header: "Centre", value: (r) => r.centreName },
    { key: "assessor", header: "Assessor", value: (r) => r.assessorName },
    { key: "date", header: "Assessment Date", value: (r) => r.assessmentDate, cell: (r) => pretty(r.assessmentDate) },
    { key: "registered", header: "Registered", value: (r) => r.registered, align: "right" },
    { key: "present", header: "Present", value: (r) => r.present, align: "right" },
    { key: "absent", header: "Absent", value: (r) => r.absent, align: "right" },
    { key: "percentage", header: "Attendance %", value: (r) => r.percentage, align: "right", cell: (r) => `${r.percentage}%` },
    { key: "signed", header: "Signed Sheet", value: (r) => (r.signed ? "Uploaded" : "Pending"), cell: (r) => <Badge value={r.signed ? "Completed" : "Pending"} /> },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Attendance"
        description="Attendance registers carry candidate photographs automatically, with signature columns for candidate, assessor and centre coordinator."
        crumbs={[{ label: "Operations" }, { label: "Attendance" }]}
      />
      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Attendance registers"
        fileName="attendance_registers"
        onRowClick={(r) => router.push(`/batches/${r.id}`)}
        filters={[
          { key: "status", label: "Status", options: ["Today", "Upcoming", "Completed", "Postponed", "Locked"], match: (r, v) => r.status === v },
          { key: "signed", label: "Signed sheet", options: ["Uploaded", "Pending"], match: (r, v) => (v === "Uploaded" ? r.signed : !r.signed) },
          { key: "state", label: "State", options: Array.from(new Set(rows.map((r) => r.state))), match: (r, v) => r.state === v },
        ]}
        rowActions={[
          { label: "Open batch", onSelect: (r) => router.push(`/batches/${r.id}`) },
          { label: "Register PDF", onSelect: (r) => exportAttendanceRegisterPdf(registerFor(r)) },
          { label: "Register Excel", onSelect: (r) => exportAttendanceRegisterExcel(registerFor(r)) },
          {
            label: "Print register",
            onSelect: (r) => printTable(candidatesOf(r.id), [
              { header: "Candidate ID", value: (c: Candidate) => c.candidateCode },
              { header: "Candidate Name", value: (c: Candidate) => c.name },
              { header: "Aadhaar", value: (c: Candidate) => `XXXX-${c.aadhaarLast4}` },
              { header: "Mobile", value: (c: Candidate) => c.mobile },
              { header: "Candidate Signature", value: () => "" },
            ], `Attendance Register · ${r.batchCode}`),
          },
        ]}
        toolbarActions={
          <span className="hidden items-center gap-3 text-[11px] text-ink-500 sm:flex">
            <span className="inline-flex items-center gap-1"><Download size={12} /> PDF</span>
            <span className="inline-flex items-center gap-1"><FileSpreadsheet size={12} /> Excel</span>
            <span className="inline-flex items-center gap-1"><Printer size={12} /> Print</span>
          </span>
        }
      />
    </>
  );
}

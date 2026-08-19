"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { StatTiles } from "@/components/dashboard/StatTiles";
import { BatchResultDownload } from "@/components/results/BatchResultDownload";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { batchesFor, candidatesOf } from "@/lib/services/batch.service";
import { repo } from "@/lib/services/repositories";
import { buildBreakdown } from "@/lib/scoring/marks";
import { exportResultCardPdf, verificationPayload } from "@/lib/export/resultCard";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Batch, Candidate } from "@/types";

interface Row extends Candidate {
  batch: Batch;
  batchCode: string;
  qpName: string;
  assessorName: string;
  maxTotal: number;
  passPercentage: number;
  total: number;
  percentage: number;
}

/** Marks are calculated automatically at submission; this screen publishes the result cards. */
export default function ResultsPage() {
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const refresh = useRefresh();

  const { rows, loading } = useCollection<Row>(() => {
    const batches = batchesFor(user);
    return batches.flatMap((batch) => {
      const paper = repo.questionPapers.all().find((p) => p.qpId === batch.qpId);
      const assessor = repo.users.find(batch.assessorId);
      const maxTotal = paper?.marks ?? 100;
      const passPercentage = paper?.passPercentage ?? 50;
      return candidatesOf(batch.id).map((candidate) => {
        const breakdown = buildBreakdown(candidate.theoryMarks ?? 0, candidate.practicalMarks ?? 0, maxTotal, passPercentage);
        return {
          ...candidate,
          batch,
          batchCode: batch.batchCode,
          qpName: repo.qps.find(batch.qpId)?.name ?? "Unmapped",
          assessorName: assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned",
          maxTotal,
          passPercentage,
          total: breakdown.total,
          percentage: breakdown.percentage,
        };
      });
    });
  }, [user?.id]);

  const declared = rows.filter((r) => r.result !== "Pending");
  const passed = rows.filter((r) => r.result === "Pass").length;
  const failed = rows.filter((r) => r.result === "Fail").length;

  const columns: Column<Row>[] = [
    { key: "code", header: "Candidate ID", value: (r) => r.candidateCode, cell: (r) => <span className="font-mono text-xs">{r.candidateCode}</span> },
    { key: "name", header: "Candidate Name", value: (r) => r.name },
    { key: "batch", header: "Batch ID", value: (r) => r.batchCode },
    { key: "qp", header: "Qualification Pack", value: (r) => r.qpName },
    { key: "date", header: "Assessment Date", value: (r) => r.batch.assessmentDate, cell: (r) => pretty(r.batch.assessmentDate) },
    { key: "attendance", header: "Attendance", value: (r) => r.attendance, cell: (r) => <Badge value={r.attendance} /> },
    { key: "theory", header: "Theory", value: (r) => r.theoryMarks ?? 0, align: "right" },
    { key: "practical", header: "Practical", value: (r) => r.practicalMarks ?? 0, align: "right" },
    { key: "total", header: "Total", value: (r) => r.total, align: "right", cell: (r) => `${r.total} / ${r.maxTotal}` },
    { key: "percentage", header: "Percentage", value: (r) => r.percentage, align: "right", cell: (r) => `${r.percentage}%` },
    { key: "grade", header: "Grade", value: (r) => r.grade ?? "—" },
    { key: "result", header: "Result", value: (r) => r.result, cell: (r) => <Badge value={r.result} /> },
    { key: "verification", header: "Verification Code", value: (r) => verificationPayload(r, r.batch), hidden: true },
  ];

  const download = (row: Row) =>
    exportResultCardPdf({
      candidate: row,
      batch: row.batch,
      qp: repo.qps.find(row.batch.qpId),
      assessorName: row.assessorName,
      maxTotal: row.maxTotal,
      passPercentage: row.passPercentage,
    });

  return (
    <>
      <PageHeader
        title="Results"
        description="Theory and practical marks are totalled automatically, with percentage, grade and pass or fail status. Each candidate gets a result card carrying a digital verification code."
        crumbs={[{ label: "Operations" }, { label: "Results" }]}
      />

      <BatchResultDownload batches={batchesFor(user)} />

      <div className="mb-5">
        <StatTiles
          tiles={[
            { label: "Candidates", value: rows.length, accent: "bg-brand-blue" },
            { label: "Results declared", value: declared.length, accent: "bg-brand-teal" },
            { label: "Passed", value: passed, accent: "bg-brand-green" },
            { label: "Failed", value: failed, accent: "bg-brand-red" },
            { label: "Pending", value: rows.length - declared.length, accent: "bg-brand-yellow" },
          ]}
        />
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Candidate results"
        fileName="candidate_results"
        filters={[
          { key: "result", label: "Result", options: ["Pass", "Fail", "Pending"], match: (r, v) => r.result === v },
          { key: "attendance", label: "Attendance", options: ["Present", "Absent", "Incomplete", "Pending"], match: (r, v) => r.attendance === v },
          { key: "grade", label: "Grade", options: ["A+", "A", "B", "C", "D", "F"], match: (r, v) => r.grade === v },
          { key: "batch", label: "Batch", options: Array.from(new Set(rows.map((r) => r.batchCode))), match: (r, v) => r.batchCode === v },
        ]}
        rowActions={[
          { label: "Download result card", onSelect: download },
          {
            label: "Mark absent",
            onSelect: (r) => { repo.candidates.update(r.id, { attendance: "Absent", result: "Fail", theoryMarks: 0, practicalMarks: 0 }); toast(`${r.name} marked absent`, "error"); refresh(); },
          },
        ]}
        bulkActions={[
          { label: "Download result cards", onSelect: (selected) => { selected.forEach(download); toast(`${selected.length} result cards generated`); } },
        ]}
      />
    </>
  );
}

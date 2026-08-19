"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Download, FileSpreadsheet, Lock, Printer, Unlock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/table/DataTable";
import { BatchDocuments } from "@/components/batches/BatchDocuments";
import { BatchPhotos } from "@/components/batches/BatchPhotos";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { batchStats, candidatesOf, derivedStatus, lockBatch, unlockBatch } from "@/lib/services/batch.service";
import { exportAttendanceRegisterExcel, exportAttendanceRegisterPdf } from "@/lib/export/attendanceRegister";
import { exportPdfTable, printTable } from "@/lib/export/pdf";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import { pretty } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Candidate } from "@/types";

export default function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [tab, setTab] = useState("candidates");

  const batch = useCollection(() => { const found = repo.batches.find(id); return found ? [{ ...found, status: derivedStatus(found) }] : []; }, [id]).rows[0];
  const { rows: candidates, loading } = useCollection<Candidate>(() => candidatesOf(id), [id]);

  if (!batch) return <PageHeader title="Batch not found" description="It may have been removed." crumbs={[{ label: "Batches", href: "/batches" }]} />;

  const stats = batchStats(batch.id);
  const qp = repo.qps.find(batch.qpId);
  const assessor = repo.users.find(batch.assessorId);
  const assessorName = assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned";

  const columns: Column<Candidate>[] = [
    { key: "code", header: "Candidate ID", value: (r) => r.candidateCode, cell: (r) => <span className="font-mono text-xs">{r.candidateCode}</span> },
    { key: "name", header: "Candidate Name", value: (r) => r.name },
    { key: "gender", header: "Gender", value: (r) => r.gender, hidden: true },
    { key: "aadhaar", header: "Aadhaar", value: (r) => r.aadhaarLast4, cell: (r) => `XXXX-${r.aadhaarLast4}` },
    { key: "mobile", header: "Mobile", value: (r) => r.mobile },
    { key: "attendance", header: "Attendance", value: (r) => r.attendance, cell: (r) => <Badge value={r.attendance} /> },
    { key: "theory", header: "Theory", value: (r) => r.theoryMarks ?? "—", align: "right" },
    { key: "practical", header: "Practical", value: (r) => r.practicalMarks ?? "—", align: "right" },
    { key: "result", header: "Result", value: (r) => r.result, cell: (r) => <Badge value={r.result} /> },
  ];

  const registerInput = { batch, qp, assessorName, candidates };

  const completionReport = () => {
    exportPdfTable(
      candidates,
      [
        { header: "Candidate ID", value: (c: Candidate) => c.candidateCode },
        { header: "Name", value: (c: Candidate) => c.name },
        { header: "Attendance", value: (c: Candidate) => c.attendance },
        { header: "Theory", value: (c: Candidate) => c.theoryMarks ?? "—" },
        { header: "Practical", value: (c: Candidate) => c.practicalMarks ?? "—" },
        { header: "Result", value: (c: Candidate) => c.result },
      ],
      `Batch Completion Report · ${batch.batchCode} · ${batch.centreName} · Assessor ${assessorName}`,
      `batch_completion_${batch.batchCode}.pdf`,
    );
  };

  return (
    <>
      <PageHeader
        title={batch.batchCode}
        description={`${qp?.name ?? "Unmapped pack"} · ${batch.centreName} · ${pretty(batch.assessmentDate)} ${batch.startTime}-${batch.endTime}`}
        crumbs={[{ label: "Operations" }, { label: "Batches", href: "/batches" }, { label: batch.batchCode }]}
        actions={
          <>
            <Badge value={batch.status} />
            {batch.status === "Locked" && user?.role === "SUPER_ADMIN" ? (
              <Button variant="outline" onClick={() => { unlockBatch(batch.id); toast("Batch unlocked"); refresh(); }}><Unlock size={15} /> Unlock</Button>
            ) : batch.status !== "Locked" && can(user, "batch", "edit") ? (
              <Button variant="outline" onClick={() => { lockBatch(batch.id); toast("Batch locked"); refresh(); }}><Lock size={15} /> Lock batch</Button>
            ) : null}
          </>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Registered", stats.registered], ["Present", stats.present], ["Absent", stats.absent],
          ["Completed", stats.completed], ["Passed", stats.passed], ["Attendance %", `${stats.percentage}%`],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-xl border border-line bg-surface px-4 py-3 dark:border-ink-700 dark:bg-ink-900/70">
            <p className="text-[11px] uppercase tracking-wide text-ink-500">{label as string}</p>
            <p className="font-display text-xl font-bold text-ink-900 dark:text-white">{value as string}</p>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <Tabs
          tabs={[
            { key: "candidates", label: "Candidates", count: candidates.length },
            { key: "attendance", label: "Attendance register" },
            { key: "documents", label: "Documents", count: batch.documents.length },
            { key: "photos", label: "Batch photographs", count: batch.photos.length },
            { key: "summary", label: "Batch summary" },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === "candidates" ? (
        <DataTable
          rows={candidates}
          columns={columns}
          rowId={(r) => r.id}
          loading={loading}
          title={`Candidates · ${batch.batchCode}`}
          fileName={`candidates_${batch.batchCode}`}
          filters={[
            { key: "attendance", label: "Attendance", options: ["Present", "Absent", "Incomplete", "Pending"], match: (r, v) => r.attendance === v },
            { key: "result", label: "Result", options: ["Pass", "Fail", "Pending"], match: (r, v) => r.result === v },
          ]}
          rowActions={[
            { label: "Mark present", onSelect: (r) => { repo.candidates.update(r.id, { attendance: "Present" }); refresh(); } },
            { label: "Mark absent", onSelect: (r) => { repo.candidates.update(r.id, { attendance: "Absent" }); refresh(); } },
          ]}
        />
      ) : null}

      {tab === "attendance" ? (
        <Card>
          <CardHeader title="Attendance register" subtitle="Candidate photographs are pulled from registration automatically" />
          <CardBody className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => exportAttendanceRegisterPdf(registerInput)}><Download size={15} /> Download PDF</Button>
              <Button variant="outline" onClick={() => exportAttendanceRegisterExcel(registerInput)}><FileSpreadsheet size={15} /> Download Excel</Button>
              <Button variant="outline" onClick={() => printTable(candidates, [
                { header: "Candidate ID", value: (c: Candidate) => c.candidateCode },
                { header: "Candidate Name", value: (c: Candidate) => c.name },
                { header: "Aadhaar", value: (c: Candidate) => `XXXX-${c.aadhaarLast4}` },
                { header: "Mobile", value: (c: Candidate) => c.mobile },
                { header: "Candidate Signature", value: () => "" },
              ], `Attendance Register · ${batch.batchCode}`)}>
                <Printer size={15} /> Print
              </Button>
            </div>
            <p className="text-xs text-ink-500">
              The register carries the candidate photo, ID, name, Aadhaar, mobile and a signature column, with assessor and centre coordinator signature blocks and present / absent totals.
            </p>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-500">Signed attendance sheet</span>
              <input type="file" accept=".pdf,image/*"
                onChange={(e) => { const file = e.target.files?.[0]; if (file) { repo.batches.update(batch.id, { signedAttendanceFile: file.name }); toast("Signed attendance uploaded"); refresh(); } }}
                className="text-xs" />
              {batch.signedAttendanceFile ? <p className="mt-1 text-[11px] text-[#4b7a1f]">Uploaded: {batch.signedAttendanceFile}</p> : null}
            </label>
          </CardBody>
        </Card>
      ) : null}

      {tab === "documents" ? (
        <Card>
          <CardHeader title="Document verification" subtitle="All seven document types are stored against this batch" />
          <CardBody><BatchDocuments batch={batch} canVerify={can(user, "document", "approve")} /></CardBody>
        </Card>
      ) : null}

      {tab === "photos" ? (
        <Card>
          <CardHeader title="Batch photographs" subtitle="GPS, timestamp, candidate count and device are stored with each capture" />
          <CardBody><BatchPhotos batch={batch} /></CardBody>
        </Card>
      ) : null}

      {tab === "summary" ? (
        <Card>
          <CardHeader title="Batch summary" subtitle="Generated from live batch data" action={<Button variant="outline" size="sm" onClick={completionReport}><Download size={15} /> Batch completion report</Button>} />
          <CardBody>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Batch ID", batch.batchCode], ["Qualification pack", qp ? `${qp.name} (${qp.code})` : "Unmapped"],
                ["Centre", batch.centreName], ["Training partner", batch.trainingPartner],
                ["Assessor", assessorName], ["Assessment date", pretty(batch.assessmentDate)],
                ["Total candidates", String(stats.registered)], ["Present", String(stats.present)],
                ["Absent", String(stats.absent)], ["Completed", String(stats.completed)],
                ["Passed", String(stats.passed)], ["Failed", String(stats.failed)],
                ["Pending verification", String(stats.pendingVerification)],
                ["Documents uploaded", `${stats.documentsUploaded} of 7`],
                ["Photographs captured", `${stats.photosCaptured} of 6`],
                ["Signed attendance", stats.attendanceUploaded ? "Uploaded" : "Pending"],
                ["Batch locked", stats.locked ? "Yes" : "No"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-500">{label}</dt>
                  <dd className="text-sm font-medium text-ink-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
      ) : null}
    </>
  );
}

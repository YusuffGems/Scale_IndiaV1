"use client";

import { useState } from "react";
import { Download, Unlock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/table/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { EvidenceGallery } from "@/components/evidence/EvidenceGallery";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { candidatesOf, listBatches, unlockBatch } from "@/lib/services/batch.service";
import { assessmentTypeOf, capturesOf, ensureAssessmentId, fieldworkOf } from "@/lib/services/fieldwork.service";
import { downloadAssessorAttendanceSheet } from "@/lib/export/assessorAttendanceSheet";
import { downloadCapture } from "@/lib/media/download";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { pretty, prettyDateTime } from "@/lib/utils/date";
import type { Column } from "@/components/table/types";
import type { Batch, CaptureRecord } from "@/types";

interface Row extends Batch {
  assessmentRef: string;
  assessorName: string;
  assessorCode: string;
  qpName: string;
  captures: CaptureRecord[];
  photoCount: number;
  videoCount: number;
  candidateFiles: number;
  signed: boolean;
  lockedLabel: string;
}

/** Super admin view of everything assessors captured in the field. */
export default function EvidencePage() {
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const refresh = useRefresh();
  const [openId, setOpenId] = useState<string | null>(null);

  const { rows, loading } = useCollection<Row>(() =>
    listBatches().map((batch) => {
      const work = fieldworkOf(batch);
      const assessor = repo.users.find(batch.assessorId);
      const captures = capturesOf(batch);
      return {
        ...batch,
        assessmentRef: ensureAssessmentId(batch),
        assessorName: assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned",
        assessorCode: assessor?.assessorCode ?? "—",
        qpName: repo.qps.find(batch.qpId)?.name ?? "Unmapped",
        captures,
        photoCount: work.finalPhotos.length,
        videoCount: work.finalVideos.length,
        candidateFiles: captures.filter((c) => c.kind.startsWith("candidate")).length,
        signed: Boolean(work.signedAttendance),
        lockedLabel: work.lockedAt ? prettyDateTime(work.lockedAt) : "—",
      };
    }));

  const active = rows.find((row) => row.id === openId);

  const columns: Column<Row>[] = [
    { key: "batch", header: "Batch ID", value: (r) => r.batchCode, cell: (r) => <span className="font-mono text-xs">{r.batchCode}</span> },
    { key: "assessment", header: "Assessment ID", value: (r) => r.assessmentRef, cell: (r) => <span className="font-mono text-xs">{r.assessmentRef}</span> },
    { key: "qp", header: "Qualification Pack", value: (r) => r.qpName },
    { key: "centre", header: "Centre", value: (r) => r.centreName },
    { key: "assessor", header: "Assessor", value: (r) => `${r.assessorName} (${r.assessorCode})` },
    { key: "date", header: "Assessment Date", value: (r) => r.assessmentDate, cell: (r) => pretty(r.assessmentDate) },
    { key: "photos", header: "Photos", value: (r) => r.photoCount, align: "right" },
    { key: "videos", header: "Videos", value: (r) => r.videoCount, align: "right" },
    { key: "candidateFiles", header: "Candidate Files", value: (r) => r.candidateFiles, align: "right" },
    { key: "signed", header: "Signed Sheet", value: (r) => (r.signed ? "Uploaded" : "Pending"), cell: (r) => <Badge value={r.signed ? "Completed" : "Pending"} /> },
    { key: "locked", header: "Locked At", value: (r) => r.lockedLabel },
    { key: "status", header: "Status", value: (r) => r.status, cell: (r) => <Badge value={r.status} /> },
  ];

  const attendanceSheet = (row: Row) =>
    downloadAssessorAttendanceSheet({
      batch: row,
      qp: repo.qps.find(row.qpId),
      assessor: repo.users.find(row.assessorId) ?? null,
      candidates: candidatesOf(row.id),
      assessmentId: row.assessmentRef,
    });

  return (
    <>
      <PageHeader
        title="Assessor Evidence"
        description="Photographs, videos and attendance sheets uploaded by assessors, with GPS, timestamp and device details. View or download any file."
        crumbs={[{ label: "Operations" }, { label: "Assessor Evidence" }]}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Assessor evidence"
        fileName="assessor_evidence"
        onRowClick={(r) => setOpenId(r.id)}
        filters={[
          { key: "status", label: "Status", options: ["Today", "Upcoming", "Completed", "Postponed", "Locked"], match: (r, v) => r.status === v },
          { key: "signed", label: "Signed sheet", options: ["Uploaded", "Pending"], match: (r, v) => (v === "Uploaded" ? r.signed : !r.signed) },
          { key: "assessor", label: "Assessor", options: Array.from(new Set(rows.map((r) => r.assessorName))), match: (r, v) => r.assessorName === v },
        ]}
        rowActions={[
          { label: "View evidence", onSelect: (r) => setOpenId(r.id) },
          { label: "Download attendance sheet", onSelect: attendanceSheet },
          {
            label: "Download signed sheet",
            hidden: (r) => !r.signed,
            onSelect: async (r) => {
              const sheet = fieldworkOf(r).signedAttendance;
              if (sheet && (await downloadCapture(sheet))) return;
              toast("The signed sheet was not stored on this device", "error");
            },
          },
          {
            label: "Download all files",
            onSelect: async (r) => {
              for (const record of r.captures) await downloadCapture(record);
              toast(`${r.captures.length} files queued`);
            },
          },
          {
            label: "Unlock batch",
            hidden: (r) => r.status !== "Locked" || user?.role !== "SUPER_ADMIN",
            onSelect: (r) => {
              unlockBatch(r.id);
              recordAudit({ actor: user, action: "Batch unlocked", module: "assessment", entityId: r.id, detail: `${r.batchCode} reopened` });
              toast("Batch unlocked");
              refresh();
            },
          },
        ]}
      />

      <Modal
        open={Boolean(active)}
        title={active ? `Evidence · ${active.batchCode}` : "Evidence"}
        subtitle={active ? `${active.assessmentRef} · ${active.assessorName} (${active.assessorCode}) · ${assessmentTypeOf(active)}` : undefined}
        width="xl"
        onClose={() => setOpenId(null)}
        footer={
          <>
            {active && active.status === "Locked" && user?.role === "SUPER_ADMIN" ? (
              <Button variant="outline" onClick={() => { unlockBatch(active.id); toast("Batch unlocked"); refresh(); setOpenId(null); }}>
                <Unlock size={15} /> Unlock batch
              </Button>
            ) : null}
            {active ? <Button variant="outline" onClick={() => attendanceSheet(active)}><Download size={15} /> Attendance sheet</Button> : null}
            <Button onClick={() => setOpenId(null)}>Close</Button>
          </>
        }
      >
        {active ? <EvidenceGallery records={active.captures} /> : null}
      </Modal>
    </>
  );
}

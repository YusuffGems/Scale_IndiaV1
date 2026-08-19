"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FileDrop } from "@/components/ui/FileDrop";
import { CandidatePreviewTable } from "@/components/candidates/CandidatePreviewTable";
import { UploadedBatches } from "@/components/candidates/UploadedBatches";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { parseFile } from "@/lib/parsers";
import { downloadTemplate } from "@/lib/export/tabular";
import { issuesByRow, validateCandidateRows, type CandidateRow } from "@/lib/validation/candidate.validator";
import type { RowIssue } from "@/lib/validation/rules";
import { recordAudit } from "@/lib/services/audit.service";
import { notify } from "@/lib/services/notification.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { addDaysISO, toISODay } from "@/lib/utils/date";
import type { Batch, Candidate } from "@/types";

const TEMPLATE_HEADERS = [
  "slNo", "batchType", "batchId", "candidateId", "candidateName", "password", "gender", "aadhaarLast4",
  "mobile", "qpCode", "qpName", "centreName", "centreAddress", "trainingPartner", "district", "state",
  "scheme", "assessorId", "assessmentDate", "startTime", "endTime", "batchStatus",
];

const SAMPLE = [{
  slNo: "1", batchType: "Fresh Assessment", batchId: "LSSC-B-24010", candidateId: "LSSC-B-24010-C001",
  candidateName: "Candidate Name", password: "Cand@123", gender: "Female", aadhaarLast4: "1234",
  mobile: "9876543210", qpCode: "LSS/Q2301", qpName: "Leather Goods Cutter", centreName: "GIID Skill Centre",
  centreAddress: "Tambaram Sanatorium, Chennai", trainingPartner: "GIID Tambaram", district: "Chengalpattu",
  state: "Tamil Nadu", scheme: "PMKVY 4.0", assessorId: "SI-ASR-0001", assessmentDate: addDaysISO(7),
  startTime: "09:30", endTime: "16:30", batchStatus: "Upcoming",
}];

const STEPS = ["Download template", "Upload file", "Validate", "Preview and fix", "Submit"];

export default function BulkUploadPage() {
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);

  const qps = useCollection(() => repo.qps.all()).rows;
  const assessors = useCollection(() => repo.users.where((u) => u.role === "ASSESSOR")).rows;
  const existingBatches = useCollection(() => repo.batches.all()).rows;
  const existingCandidates = useCollection(() => repo.candidates.all()).rows;

  const [rows, setRows] = useState<CandidateRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [step, setStep] = useState(0);

  const issues: RowIssue[] = useMemo(
    () =>
      validateCandidateRows(rows, {
        knownQpCodes: qps.map((q) => q.code),
        knownAssessorIds: assessors.map((a) => a.assessorCode ?? ""),
        existingBatchCodes: existingBatches.map((b) => b.batchCode),
        existingCandidateCodes: existingCandidates.map((c) => c.candidateCode),
      }),
    [rows, qps, assessors, existingBatches, existingCandidates],
  );

  const issueMap = issuesByRow(issues);
  const errorRows = new Set(issues.filter((i) => i.severity === "error").map((i) => i.row));
  const validRows = rows.filter((_, index) => !errorRows.has(index));

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    const result = await parseFile(file);
    setFileName(file.name);
    setRows(result.rows as CandidateRow[]);
    setStep(3);
  };

  const edit = (index: number, field: keyof CandidateRow, value: string) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const submit = () => {
    if (!validRows.length) return toast("Fix the highlighted rows before submitting", "error");

    const grouped = validRows.reduce<Record<string, CandidateRow[]>>((acc, row) => {
      const key = row.batchId ?? "unassigned";
      acc[key] = [...(acc[key] ?? []), row];
      return acc;
    }, {});

    let createdBatches = 0;
    Object.entries(grouped).forEach(([batchCode, members]) => {
      const first = members[0];
      let batch = repo.batches.all().find((b) => b.batchCode === batchCode);
      if (!batch) {
        const qp = qps.find((q) => q.code.toLowerCase() === (first.qpCode ?? "").toLowerCase());
        const assessor = assessors.find((a) => a.assessorCode?.toLowerCase() === (first.assessorId ?? "").toLowerCase());
        batch = repo.batches.create({
          batchCode,
          batchType: first.batchType ?? "Fresh Assessment",
          qpId: qp?.id ?? "",
          centreName: first.centreName ?? "",
          centreAddress: first.centreAddress ?? "",
          trainingPartner: first.trainingPartner ?? "",
          district: first.district ?? "",
          state: first.state ?? "",
          scheme: first.scheme ?? "",
          assessorId: assessor?.id ?? "",
          assessmentDate: toISODay(first.assessmentDate ?? "") || addDaysISO(7),
          startTime: first.startTime ?? "09:30",
          endTime: first.endTime ?? "16:30",
          status: "Upcoming",
          candidateCount: members.length,
          documents: [],
          photos: [],
        } as Omit<Batch, "id" | "createdAt" | "updatedAt">, user?.email);
        createdBatches += 1;
      } else {
        repo.batches.update(batch.id, { candidateCount: batch.candidateCount + members.length });
      }

      members.forEach((member) => {
        repo.candidates.create({
          batchId: batch!.id,
          candidateCode: member.candidateId ?? "",
          name: member.candidateName ?? "",
          password: member.password || "Cand@123",
          gender: ((member.gender ?? "Other").replace(/^./, (c) => c.toUpperCase())) as Candidate["gender"],
          aadhaarLast4: member.aadhaarLast4 ?? "",
          mobile: member.mobile ?? "",
          qpCode: member.qpCode ?? "",
          photoUrl: member.photoUrl,
          attendance: "Pending",
          theoryMarks: null,
          practicalMarks: null,
          result: "Pending",
        } as Omit<Candidate, "id" | "createdAt" | "updatedAt">, user?.email);
      });
    });

    recordAudit({ actor: user, action: "Bulk candidate upload", module: "candidate", detail: `${validRows.length} candidates, ${createdBatches} new batches` });
    notify("Assessment Scheduled", `${validRows.length} candidates imported across ${Object.keys(grouped).length} batches`, "success");
    toast(`${validRows.length} candidates imported`);
    setRows([]);
    setFileName(null);
    setStep(0);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="Bulk Candidate Upload"
        description="Upload the candidate sheet, fix anything flagged right here, then import only the valid records."
        crumbs={[{ label: "Operations" }, { label: "Bulk Candidate Upload" }]}
      />

      <ol className="mb-5 flex flex-wrap gap-2">
        {STEPS.map((label, index) => (
          <li key={label} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
            index <= step ? "border-brand-blue bg-brand-blueSoft text-brand-blueDark" : "border-line text-ink-500"
          }`}>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-bold">{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Step 1 · Sample template" subtitle="Batch ID and Candidate ID are mandatory" />
          <CardBody>
            <Button variant="outline" onClick={() => { downloadTemplate(TEMPLATE_HEADERS, SAMPLE, "candidate_upload_template.xlsx"); setStep(1); }}>
              <Download size={15} /> Download Excel template
            </Button>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Step 2 · Upload the filled sheet" subtitle="Excel, CSV or JSON" />
          <CardBody>
            <FileDrop accept=".xlsx,.xls,.csv,.json" hint={fileName ?? "The file is validated as soon as it lands"} onFiles={handleFiles} />
          </CardBody>
        </Card>
      </div>

      {rows.length ? (
        <Card className="mt-4">
          <CardHeader
            title="Steps 3 and 4 · Validation and inline fixes"
            subtitle="Edit any cell below. Rows clear as soon as their errors are resolved."
            action={
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-[#4b7a1f]"><CheckCircle2 size={14} /> {validRows.length} ready</span>
                {errorRows.size ? <span className="flex items-center gap-1 text-brand-red"><AlertTriangle size={14} /> {errorRows.size} to fix</span> : null}
                <Button size="sm" disabled={!validRows.length} onClick={submit}>Submit {validRows.length} records</Button>
              </div>
            }
          />
          <CardBody className="p-4">
            <CandidatePreviewTable
              rows={rows}
              issues={issueMap}
              onEdit={edit}
              onDelete={(index) => setRows((prev) => prev.filter((_, i) => i !== index))}
            />
          </CardBody>
        </Card>
      ) : null}

      <div className="mt-4">
        <UploadedBatches />
      </div>
    </>
  );
}

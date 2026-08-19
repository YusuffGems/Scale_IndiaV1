"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, IdCard, Search } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { repo } from "@/lib/services/repositories";
import { candidatesOf } from "@/lib/services/batch.service";
import { ensureAssessmentId } from "@/lib/services/fieldwork.service";
import { buildBreakdown } from "@/lib/scoring/marks";
import { exportCsv, exportExcel, type ExportColumn } from "@/lib/export/tabular";
import { exportPdfTable, printTable } from "@/lib/export/pdf";
import { exportResultCardPdf } from "@/lib/export/resultCard";
import { useToastStore } from "@/store/toastStore";
import { pretty } from "@/lib/utils/date";
import type { Batch } from "@/types";

type Row = Record<string, string | number>;

const COLUMNS: ExportColumn<Row>[] = [
  { header: "SL No", value: (r) => Number(r.sl) },
  { header: "Candidate ID", value: (r) => String(r.code) },
  { header: "Candidate Name", value: (r) => String(r.name) },
  { header: "Gender", value: (r) => String(r.gender) },
  { header: "Mobile", value: (r) => String(r.mobile) },
  { header: "Attendance", value: (r) => String(r.attendance) },
  { header: "Theory", value: (r) => Number(r.theory) },
  { header: "Practical", value: (r) => Number(r.practical) },
  { header: "Total", value: (r) => Number(r.total) },
  { header: "Percentage", value: (r) => Number(r.percentage) },
  { header: "Grade", value: (r) => String(r.grade) },
  { header: "Result", value: (r) => String(r.result) },
];

/** Everything a batch can be found by, flattened once for searching. */
function haystack(batch: Batch): string {
  const qp = repo.qps.find(batch.qpId);
  const assessor = repo.users.find(batch.assessorId);
  return [
    batch.batchCode, batch.assessmentId, batch.centreName, batch.trainingPartner,
    batch.district, batch.state, batch.scheme, batch.jobRole, batch.assessmentDate,
    qp?.name, qp?.code, assessor ? `${assessor.firstName} ${assessor.lastName}` : "", assessor?.assessorCode,
  ].filter(Boolean).join(" ").toLowerCase();
}

/** Batch-wise result export: one batch, every candidate, any format. */
export function BatchResultDownload({ batches }: { batches: Batch[] }) {
  const toast = useToastStore((s) => s.push);
  const [query, setQuery] = useState("");
  const [batchId, setBatchId] = useState("");

  const term = query.trim().toLowerCase();
  const matches = useMemo(
    () => (term ? batches.filter((item) => haystack(item).includes(term)) : batches),
    [batches, term],
  );

  /** Keep the selection valid: fall back to the first match as the search narrows. */
  const batch = matches.find((item) => item.id === batchId) ?? matches[0];
  if (batches.length === 0) return null;

  const qp = batch ? repo.qps.find(batch.qpId) : undefined;
  const assessor = batch ? repo.users.find(batch.assessorId) : undefined;
  const assessorName = assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned";
  const paper = batch ? repo.questionPapers.all().find((item) => item.qpId === batch.qpId) : undefined;
  const maxTotal = paper?.marks ?? 100;
  const passPercentage = paper?.passPercentage ?? 50;
  const candidates = batch ? candidatesOf(batch.id) : [];

  const rows: Row[] = candidates.map((candidate, index) => {
    const breakdown = buildBreakdown(candidate.theoryMarks ?? 0, candidate.practicalMarks ?? 0, maxTotal, passPercentage);
    return {
      sl: index + 1,
      code: candidate.candidateCode,
      name: candidate.name,
      gender: candidate.gender,
      mobile: candidate.mobile,
      attendance: candidate.attendance,
      theory: candidate.theoryMarks ?? 0,
      practical: candidate.practicalMarks ?? 0,
      total: breakdown.total,
      percentage: breakdown.percentage,
      grade: candidate.grade ?? "—",
      result: candidate.result,
    };
  });

  const title = batch ? `Results · ${batch.batchCode} · ${ensureAssessmentId(batch)}` : "Results";
  const file = batch ? `results_${batch.batchCode}` : "results";

  return (
    <Card className="mb-5">
      <CardHeader
        title="Batch-wise result download"
        subtitle="Search for a batch, then export every candidate's result or print all result cards at once"
      />
      <CardBody className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-[34px] text-ink-300" />
            <Input
              label="Search batch"
              className="[&_input]:pl-9"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setBatchId(""); }}
              placeholder="Batch ID, assessment ID, centre, QP, assessor, district"
              hint={`${matches.length} of ${batches.length} batches`}
            />
          </div>
          <Select
            label="Batch"
            value={batch?.id ?? ""}
            onChange={(e) => setBatchId(e.target.value)}
            options={matches.map((item) => ({ value: item.id, label: `${item.batchCode} · ${pretty(item.assessmentDate)}` }))}
            placeholder={matches.length ? "Select a batch" : "No batch matches this search"}
          />
        </div>

        {batch ? (
          <p className="text-xs text-ink-500">
            {qp ? `${qp.name} (${qp.code})` : "Unmapped pack"} · {batch.centreName} · {candidates.length} candidates · {assessorName}
          </p>
        ) : (
          <p className="rounded-lg bg-brand-yellow/15 px-3 py-2 text-xs text-[#8a6b00]">
            No batch matches that search. Clear the search box to see every batch again.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button disabled={!batch} onClick={() => exportExcel(rows, COLUMNS, file, title)}><FileSpreadsheet size={15} /> Excel</Button>
          <Button variant="outline" disabled={!batch} onClick={() => exportCsv(rows, COLUMNS, file)}><Download size={15} /> CSV</Button>
          <Button variant="outline" disabled={!batch} onClick={() => exportPdfTable(rows, COLUMNS, title, file)}><FileText size={15} /> PDF</Button>
          <Button variant="outline" disabled={!batch} onClick={() => printTable(rows, COLUMNS, title)}>Print</Button>
          <Button
            variant="outline"
            disabled={!batch || candidates.length === 0}
            onClick={() => {
              if (!batch) return;
              candidates.forEach((candidate) =>
                exportResultCardPdf({ candidate, batch, qp, assessorName, maxTotal, passPercentage }));
              toast(`${candidates.length} result cards generated`);
            }}
          >
            <IdCard size={15} /> All result cards
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

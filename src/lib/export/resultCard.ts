import type { Batch, Candidate, QualificationPack } from "@/types";
import { drawHeader, newDocument } from "./pdf";
import { pretty } from "@/lib/utils/date";
import { buildBreakdown } from "@/lib/scoring/marks";

interface ResultCardInput {
  candidate: Candidate;
  batch: Batch;
  qp?: QualificationPack;
  assessorName: string;
  maxTotal: number;
  passPercentage: number;
}

/** Verification payload encoded into the result card QR block. */
export function verificationPayload(candidate: Candidate, batch: Batch): string {
  return `SCALEINDIA|${batch.batchCode}|${candidate.candidateCode}|${candidate.result}|${batch.assessmentDate}`;
}

export function exportResultCardPdf(input: ResultCardInput): void {
  const { candidate, batch, qp, assessorName, maxTotal, passPercentage } = input;
  const breakdown = buildBreakdown(candidate.theoryMarks ?? 0, candidate.practicalMarks ?? 0, maxTotal, passPercentage);
  const doc = newDocument("p");
  let y = drawHeader(doc, "Candidate Result Card", batch.batchCode);

  if (candidate.photoUrl) {
    try {
      doc.addImage(candidate.photoUrl, "JPEG", 430, y + 4, 90, 100);
    } catch {
      /* photo optional */
    }
  }

  const lines: [string, string][] = [
    ["Candidate Name", candidate.name],
    ["Candidate ID", candidate.candidateCode],
    ["Qualification Pack", `${qp?.name ?? "—"} (${qp?.code ?? "—"})`],
    ["Batch ID", batch.batchCode],
    ["Assessment Date", pretty(batch.assessmentDate)],
    ["Assessor", assessorName],
    ["Theory Marks", String(breakdown.theory)],
    ["Practical Marks", String(breakdown.practical)],
    ["Total Marks", `${breakdown.total} / ${breakdown.maxTotal}`],
    ["Percentage", `${breakdown.percentage}%`],
    ["Grade", breakdown.grade],
    ["Result", breakdown.passed ? "PASS" : "FAIL"],
  ];

  y += 24;
  doc.setFontSize(10);
  lines.forEach(([label, value]) => {
    doc.setTextColor(74, 90, 115);
    doc.text(label, 40, y);
    doc.setTextColor(12, 21, 36);
    doc.text(String(value), 190, y);
    y += 20;
  });

  doc.setDrawColor(226, 232, 240);
  doc.rect(40, y + 10, 110, 110);
  doc.setFontSize(7);
  doc.text("Digital verification code", 44, y + 132);
  doc.text(verificationPayload(candidate, batch), 44, y + 144);
  doc.save(`result_${candidate.candidateCode}.pdf`);
}

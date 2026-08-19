import autoTable from "jspdf-autotable";
import { BRAND_BLUE, drawLetterhead, newDocument } from "./pdf";
import { pretty } from "@/lib/utils/date";
import type { Batch, Candidate, QualificationPack, User } from "@/types";

interface SheetInput {
  batch: Batch;
  qp?: QualificationPack;
  assessor: User | null;
  candidates: Candidate[];
  assessmentId: string;
}

/** Batch-specific attendance sheet the assessor prints and gets signed. */
export async function downloadAssessorAttendanceSheet({ batch, qp, assessor, candidates, assessmentId }: SheetInput): Promise<void> {
  const doc = newDocument("p");
  let y = await drawLetterhead(doc, "Assessment Attendance Sheet", `${batch.batchCode} · ${assessmentId}`);
  const assessorName = assessor ? `${assessor.firstName} ${assessor.lastName}` : "—";

  const facts: [string, string][] = [
    ["Training Partner", batch.trainingPartner],
    ["Training Centre", batch.centreName],
    ["Centre Address", batch.centreAddress],
    ["Awarding Body", batch.awardingBody ?? "Leather Sector Skill Council"],
    ["Scheme Name", batch.scheme],
    ["Job Role", batch.jobRole ?? qp?.name ?? "—"],
    ["QP Code", qp?.code ?? "—"],
    ["Batch ID", batch.batchCode],
    ["Assessment ID", assessmentId],
    ["Assessor Name", assessorName],
    ["Assessor ID", assessor?.assessorCode ?? "—"],
    ["Assessment Date", pretty(batch.assessmentDate)],
    ["Assessment Time", `${batch.startTime} - ${batch.endTime}`],
    ["Total Candidates", String(candidates.length)],
    ["Eligible Candidates", String(batch.eligibleCandidates ?? candidates.length)],
  ];

  doc.setFontSize(9);
  facts.forEach(([label, value], index) => {
    const column = index % 2 === 0 ? 40 : 300;
    if (index % 2 === 0 && index > 0) y += 15;
    doc.setTextColor(74, 90, 115);
    doc.text(`${label}:`, column, y);
    doc.setTextColor(12, 21, 36);
    doc.text(String(value).slice(0, 42), column + 96, y);
  });

  autoTable(doc, {
    startY: y + 24,
    head: [["SL No", "Candidate ID", "Candidate Name", "Attendance", "Candidate Signature"]],
    body: candidates.map((candidate, index) => [index + 1, candidate.candidateCode, candidate.name, "", ""]),
    styles: { fontSize: 9, cellPadding: 6, minCellHeight: 26, valign: "middle" },
    headStyles: { fillColor: BRAND_BLUE, textColor: 255 },
    columnStyles: { 0: { cellWidth: 42 }, 3: { cellWidth: 74 }, 4: { cellWidth: 130 } },
  });

  const endY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 42;
  doc.setFontSize(9);
  doc.setTextColor(12, 21, 36);
  [["Assessor Signature", 40], ["Centre Coordinator Signature", 220], ["Training Partner Seal", 400]].forEach(([label, x]) => {
    doc.line(Number(x), endY, Number(x) + 140, endY);
    doc.text(String(label), Number(x), endY + 14);
  });

  doc.save(`attendance_sheet_${batch.batchCode}.pdf`);
}

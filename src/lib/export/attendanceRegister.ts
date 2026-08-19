import autoTable from "jspdf-autotable";
import type { Batch, Candidate, QualificationPack } from "@/types";
import { drawLetterhead, newDocument } from "./pdf";
import { exportExcel, type ExportColumn } from "./tabular";
import { pretty } from "@/lib/utils/date";

interface RegisterInput {
  batch: Batch;
  qp?: QualificationPack;
  assessorName: string;
  candidates: Candidate[];
}

/**
 * Attendance register with the candidate photograph placed automatically -
 * photographs come from candidate registration, never from a manual attachment.
 */
export async function exportAttendanceRegisterPdf({ batch, qp, assessorName, candidates }: RegisterInput): Promise<void> {
  const doc = newDocument("p");
  let y = await drawLetterhead(doc, "Assessment Attendance Register", `${batch.batchCode} · ${pretty(batch.assessmentDate)}`);

  doc.setFontSize(9);
  const meta = [
    `Qualification Pack: ${qp?.name ?? "—"} (${qp?.code ?? "—"})`,
    `Centre: ${batch.centreName}`,
    `Training Partner: ${batch.trainingPartner}`,
    `Assessor: ${assessorName}`,
    `Assessment Date: ${pretty(batch.assessmentDate)}   ${batch.startTime} - ${batch.endTime}`,
    `Assessment ID: ${batch.assessmentId ?? "—"}`,
  ];
  meta.forEach((line) => {
    doc.text(line, 40, y);
    y += 13;
  });

  autoTable(doc, {
    startY: y + 6,
    head: [["SL", "Photo", "Candidate ID", "Candidate Name", "Aadhaar", "Mobile", "Signature"]],
    body: candidates.map((c, i) => [i + 1, "", c.candidateCode, c.name, `XXXX-XXXX-${c.aadhaarLast4}`, c.mobile, ""]),
    styles: { fontSize: 8, cellPadding: 4, minCellHeight: 42, valign: "middle" },
    headStyles: { fillColor: [11, 110, 180], textColor: 255 },
    columnStyles: { 0: { cellWidth: 26 }, 1: { cellWidth: 48 }, 6: { cellWidth: 90 } },
    didDrawCell: (data) => {
      if (data.section !== "body" || data.column.index !== 1) return;
      const candidate = candidates[data.row.index];
      if (!candidate?.photoUrl) return;
      try {
        doc.addImage(candidate.photoUrl, "JPEG", data.cell.x + 4, data.cell.y + 3, 38, 36);
      } catch {
        /* a missing or unreadable photo leaves the cell blank */
      }
    },
  });

  const endY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 30;
  const present = candidates.filter((c) => c.attendance === "Present").length;
  doc.setFontSize(9);
  doc.text(`Total Present Candidates: ${present}`, 40, endY);
  doc.text(`Total Absent Candidates: ${candidates.length - present}`, 240, endY);
  doc.text("Assessor Signature", 40, endY + 60);
  doc.text("Centre Coordinator Signature", 240, endY + 60);
  doc.text("SCALE INDIA Representative", 420, endY + 60);
  doc.save(`attendance_register_${batch.batchCode}.pdf`);
}

export function exportAttendanceRegisterExcel({ batch, candidates }: RegisterInput): void {
  const columns: ExportColumn<Candidate>[] = [
    { header: "SL No", value: (c) => candidates.indexOf(c) + 1 },
    { header: "Candidate ID", value: (c) => c.candidateCode },
    { header: "Candidate Name", value: (c) => c.name },
    { header: "Aadhaar (last 4)", value: (c) => c.aadhaarLast4 },
    { header: "Mobile", value: (c) => c.mobile },
    { header: "Attendance", value: (c) => c.attendance },
    { header: "Candidate Signature", value: () => "" },
  ];
  exportExcel(candidates, columns, `attendance_register_${batch.batchCode}.xlsx`, "Attendance");
}

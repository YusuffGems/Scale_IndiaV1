import { repo } from "@/lib/services/repositories";
import { pretty } from "@/lib/utils/date";
import { collectRolls, groupColumns, groupRolls } from "./aggregate";
import { BATCH_DOCUMENT_TYPES } from "@/types";
import type { AnyReport } from "./types";

type Row = Record<string, string | number>;

const text = (header: string, key: string) => ({ header, value: (r: Row) => String(r[key] ?? "") });
const num = (header: string, key: string) => ({ header, value: (r: Row) => Number(r[key] ?? 0) });

/** The eleven standard reports. Each one is pure data, so every export format works. */
export function reportDefinitions(): AnyReport[] {
  return [
    {
      key: "assessment",
      label: "Assessment Report",
      description: "Every scheduled batch with its assessor, schedule and outcome.",
      columns: [
        text("Batch ID", "batchCode"), text("Qualification Pack", "qpName"), text("QP Code", "qpCode"),
        text("Centre", "centre"), text("Training Partner", "trainingPartner"), text("Assessor", "assessor"),
        text("Assessment Date", "date"), text("Session", "session"), text("Status", "status"),
        num("Candidates", "candidates"), num("Present", "present"), num("Passed", "passed"),
      ],
      build: () => collectRolls().map((roll) => ({
        batchCode: roll.batch.batchCode, qpName: roll.qpName, qpCode: roll.qpCode,
        centre: roll.batch.centreName, trainingPartner: roll.batch.trainingPartner, assessor: roll.assessorName,
        date: pretty(roll.batch.assessmentDate), session: `${roll.batch.startTime} - ${roll.batch.endTime}`,
        status: roll.batch.status, candidates: roll.candidates.length, present: roll.present, passed: roll.passed,
      })),
    },
    {
      key: "candidate",
      label: "Candidate Report",
      description: "Candidate-level marks, attendance and result across all batches.",
      columns: [
        text("Candidate ID", "code"), text("Candidate Name", "name"), text("Gender", "gender"),
        text("Mobile", "mobile"), text("Batch ID", "batchCode"), text("Qualification Pack", "qpName"),
        text("Attendance", "attendance"), num("Theory", "theory"), num("Practical", "practical"),
        text("Grade", "grade"), text("Result", "result"),
      ],
      build: () => collectRolls().flatMap((roll) => roll.candidates.map((c) => ({
        code: c.candidateCode, name: c.name, gender: c.gender, mobile: c.mobile,
        batchCode: roll.batch.batchCode, qpName: roll.qpName, attendance: c.attendance,
        theory: c.theoryMarks ?? 0, practical: c.practicalMarks ?? 0, grade: c.grade ?? "—", result: c.result,
      }))),
    },
    {
      key: "qp",
      label: "QP Report",
      description: "Qualification packs with NOS, question paper and assessment counts.",
      columns: [
        text("QP Name", "name"), text("QP Code", "code"), text("Type", "type"), num("NSQF Level", "nsqf"),
        text("Version", "version"), num("NOS", "nos"), num("Question Papers", "papers"),
        num("Question Banks", "banks"), num("Batches", "batches"), text("Status", "status"),
      ],
      build: () => repo.qps.all().map((qp) => ({
        name: qp.name, code: qp.code, type: qp.type, nsqf: qp.nsqfLevel, version: qp.version,
        nos: repo.nos.where((n) => n.qpId === qp.id).length,
        papers: repo.questionPapers.where((p) => p.qpId === qp.id).length,
        banks: repo.questionBanks.where((b) => b.qpId === qp.id).length,
        batches: repo.batches.where((b) => b.qpId === qp.id).length,
        status: qp.status,
      })),
    },
    {
      key: "nos",
      label: "NOS Report",
      description: "National Occupational Standards mapped to each qualification pack.",
      columns: [
        text("NOS Name", "name"), text("NOS Code", "code"), text("Type", "type"),
        text("Qualification Pack", "qpName"), text("QP Code", "qpCode"), text("Status", "status"),
      ],
      build: () => repo.nos.all().map((nos) => {
        const qp = repo.qps.find(nos.qpId);
        return { name: nos.name, code: nos.code, type: nos.type, qpName: qp?.name ?? "—", qpCode: qp?.code ?? "—", status: nos.status };
      }),
    },
    {
      key: "assessor",
      label: "Assessor Report",
      description: "Assessor workload, assigned packs and completion record.",
      columns: [
        text("Assessor ID", "code"), text("Name", "name"), text("Mobile", "mobile"), text("Email", "email"),
        text("Client", "client"), text("Assigned QPs", "qps"), num("Batches", "batches"),
        num("Candidates", "candidates"), num("Completed", "completed"), text("Status", "status"),
      ],
      build: () => repo.users.where((u) => u.role === "ASSESSOR").map((assessor) => {
        const rolls = collectRolls().filter((r) => r.batch.assessorId === assessor.id);
        return {
          code: assessor.assessorCode ?? "—", name: `${assessor.firstName} ${assessor.lastName}`,
          mobile: assessor.mobile, email: assessor.email, client: assessor.client,
          qps: assessor.allowAllQps ? "All packs" : String(assessor.qpIds.length),
          batches: rolls.length,
          candidates: rolls.reduce((sum, r) => sum + r.candidates.length, 0),
          completed: rolls.filter((r) => r.batch.status === "Completed" || r.batch.status === "Locked").length,
          status: assessor.status,
        };
      }),
    },
    {
      key: "district", label: "District Report", description: "Assessment coverage by district.",
      columns: groupColumns("District"),
      build: () => groupRolls(collectRolls(), "District", (r) => r.batch.district),
    },
    {
      key: "state", label: "State Report", description: "Assessment coverage by state.",
      columns: groupColumns("State"),
      build: () => groupRolls(collectRolls(), "State", (r) => r.batch.state),
    },
    {
      key: "training-partner", label: "Training Partner Report", description: "Performance grouped by training partner.",
      columns: groupColumns("Training Partner"),
      build: () => groupRolls(collectRolls(), "Training Partner", (r) => r.batch.trainingPartner),
    },
    {
      key: "centre", label: "Centre Report", description: "Performance grouped by assessment centre.",
      columns: groupColumns("Centre"),
      build: () => groupRolls(collectRolls(), "Centre", (r) => r.batch.centreName),
    },
    {
      key: "attendance",
      label: "Attendance Report",
      description: "Registered, present and absent figures with attendance percentage.",
      columns: [
        text("Batch ID", "batchCode"), text("Qualification Pack", "qpName"), text("Centre", "centre"),
        text("Assessment Date", "date"), num("Registered", "registered"), num("Present", "present"),
        num("Absent", "absent"), num("Attendance %", "percentage"), text("Signed Sheet", "signed"),
      ],
      build: () => collectRolls().map((roll) => ({
        batchCode: roll.batch.batchCode, qpName: roll.qpName, centre: roll.batch.centreName,
        date: pretty(roll.batch.assessmentDate), registered: roll.candidates.length,
        present: roll.present, absent: roll.absent,
        percentage: roll.candidates.length ? Math.round((roll.present / roll.candidates.length) * 1000) / 10 : 0,
        signed: roll.batch.signedAttendanceFile ? "Uploaded" : "Pending",
      })),
    },
    {
      key: "document",
      label: "Document Verification Report",
      description: "Upload and verification progress for the seven batch documents.",
      columns: [
        text("Batch ID", "batchCode"), text("Centre", "centre"), text("Training Partner", "trainingPartner"),
        num("Uploaded", "uploaded"), num("Verified", "verified"), num("Pending", "pending"),
        text("Photographs", "photos"), text("Status", "status"),
      ],
      build: () => collectRolls().map((roll) => {
        const verified = roll.batch.documents.filter((d) => d.verified).length;
        return {
          batchCode: roll.batch.batchCode, centre: roll.batch.centreName, trainingPartner: roll.batch.trainingPartner,
          uploaded: roll.batch.documents.length, verified, pending: BATCH_DOCUMENT_TYPES.length - verified,
          photos: `${roll.batch.photos.length} of 6`,
          status: verified === BATCH_DOCUMENT_TYPES.length ? "Verified" : roll.batch.documents.length ? "In review" : "Pending",
        };
      }),
    },
  ];
}

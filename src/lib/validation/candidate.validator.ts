import { RE, duplicates, required, type RowIssue } from "./rules";

export interface CandidateRow {
  slNo?: string;
  batchType?: string;
  batchId?: string;
  candidateId?: string;
  candidateName?: string;
  password?: string;
  gender?: string;
  aadhaarLast4?: string;
  mobile?: string;
  qpCode?: string;
  qpName?: string;
  centreName?: string;
  centreAddress?: string;
  trainingPartner?: string;
  district?: string;
  state?: string;
  scheme?: string;
  assessorId?: string;
  assessmentDate?: string;
  startTime?: string;
  endTime?: string;
  batchStatus?: string;
  photoUrl?: string;
}

const GENDERS = ["male", "female", "other"];
const BATCH_STATUSES = ["upcoming", "today", "ongoing", "completed", "postponed"];

export interface CandidateValidationContext {
  knownQpCodes: string[];
  knownAssessorIds: string[];
  existingBatchCodes: string[];
  existingCandidateCodes: string[];
}

/** Returns one issue list for the whole upload, keyed by zero-based row index. */
export function validateCandidateRows(rows: CandidateRow[], ctx: CandidateValidationContext): RowIssue[] {
  const issues: RowIssue[] = [];
  const dupCandidates = duplicates(rows, (r) => r.candidateId ?? "");
  const dupAadhaar = duplicates(rows.filter((r) => r.aadhaarLast4), (r) => `${r.aadhaarLast4}-${r.mobile}`);
  const qpCodes = ctx.knownQpCodes.map((c) => c.toLowerCase());
  const assessors = ctx.knownAssessorIds.map((c) => c.toLowerCase());

  rows.forEach((row, index) => {
    const push = (field: string, message: string, severity: RowIssue["severity"] = "error") =>
      issues.push({ row: index, field, message, severity });

    if (!required(row.batchId)) push("batchId", "Batch ID is required");
    if (!required(row.candidateId)) push("candidateId", "Candidate ID is required");
    if (!required(row.candidateName)) push("candidateName", "Candidate name is required");

    if (row.candidateId && dupCandidates.has(row.candidateId.toLowerCase())) push("candidateId", "Duplicate candidate ID in this file");
    if (row.candidateId && ctx.existingCandidateCodes.includes(row.candidateId)) push("candidateId", "Candidate ID already exists in the portal");
    if (row.batchId && ctx.existingBatchCodes.includes(row.batchId)) push("batchId", "Batch ID already scheduled", "warning");

    if (row.mobile && !RE.mobile.test(String(row.mobile).trim())) push("mobile", "Mobile must be 10 digits starting 6-9");
    if (row.aadhaarLast4 && !RE.aadhaar4.test(String(row.aadhaarLast4).trim())) push("aadhaarLast4", "Enter the last 4 Aadhaar digits");
    if (row.aadhaarLast4 && dupAadhaar.has(`${row.aadhaarLast4}-${row.mobile}`)) push("aadhaarLast4", "Duplicate Aadhaar and mobile combination");
    if (row.gender && !GENDERS.includes(String(row.gender).toLowerCase())) push("gender", "Gender must be Male, Female or Other");
    if (row.qpCode && !qpCodes.includes(String(row.qpCode).toLowerCase())) push("qpCode", "Qualification pack code not found");
    if (row.assessorId && !assessors.includes(String(row.assessorId).toLowerCase())) push("assessorId", "Assessor ID not found");
    if (row.assessmentDate && !RE.isoDate.test(String(row.assessmentDate).trim())) push("assessmentDate", "Use the date format YYYY-MM-DD");
    if (row.startTime && !RE.time.test(String(row.startTime).trim())) push("startTime", "Use 24-hour time, for example 09:30");
    if (row.endTime && !RE.time.test(String(row.endTime).trim())) push("endTime", "Use 24-hour time, for example 17:00");
    if (row.batchStatus && !BATCH_STATUSES.includes(String(row.batchStatus).toLowerCase())) push("batchStatus", "Unknown batch status");
  });

  return issues;
}

export function issuesByRow(issues: RowIssue[]): Map<number, RowIssue[]> {
  const map = new Map<number, RowIssue[]>();
  issues.forEach((issue) => {
    const list = map.get(issue.row) ?? [];
    list.push(issue);
    map.set(issue.row, list);
  });
  return map;
}

export function errorCount(issues: RowIssue[]): number {
  return issues.filter((i) => i.severity === "error").length;
}

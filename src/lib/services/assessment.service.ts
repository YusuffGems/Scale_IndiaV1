import { repo } from "./repositories";
import { buildBreakdown, scoreAnswers } from "@/lib/scoring/marks";
import { questionsOf } from "./questionBank.service";
import { notify } from "./notification.service";
import type { Candidate, GeoStamp, Question } from "@/types";

const DRAFT_KEY = "si.assessment.draft";

export interface AssessmentDraft {
  batchId: string;
  candidateId: string;
  answers: Record<string, string[]>;
  practicalRemarks: Record<string, string>;
  practicalMarks: Record<string, number>;
  index: number;
  startedAt: string;
  verification?: {
    photo?: string;
    video?: string;
    signature?: string;
    geo?: GeoStamp;
  };
}

/** Auto-save so an interrupted assessment can be resumed on the same device. */
export function saveDraft(draft: AssessmentDraft): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${DRAFT_KEY}.${draft.batchId}.${draft.candidateId}`, JSON.stringify(draft));
}

export function loadDraft(batchId: string, candidateId: string): AssessmentDraft | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`${DRAFT_KEY}.${batchId}.${candidateId}`);
  return raw ? (JSON.parse(raw) as AssessmentDraft) : null;
}

export function clearDraft(batchId: string, candidateId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(`${DRAFT_KEY}.${batchId}.${candidateId}`);
}

export interface SubmissionChecklist {
  theoryComplete: boolean;
  practicalComplete: boolean;
  evidenceUploaded: boolean;
  attendanceUploaded: boolean;
  documentsUploaded: boolean;
  candidateVerified: boolean;
}

export function checklistFor(draft: AssessmentDraft, questions: Question[], batchId: string): SubmissionChecklist {
  const theory = questions.filter((q) => q.section === "Theory");
  const practical = questions.filter((q) => q.section === "Practical");
  const batch = repo.batches.find(batchId);
  return {
    theoryComplete: theory.every((q) => (draft.answers[q.id] ?? []).length > 0),
    practicalComplete: practical.every((q) => draft.practicalMarks[q.id] !== undefined),
    evidenceUploaded: Object.keys(draft.practicalRemarks).length > 0,
    attendanceUploaded: Boolean(batch?.signedAttendanceFile),
    documentsUploaded: (batch?.documents.length ?? 0) > 0,
    candidateVerified: Boolean(draft.verification?.photo && draft.verification?.signature),
  };
}

/** Scores the sheet, writes the result and marks attendance in one step. */
export function submitAssessment(draft: AssessmentDraft, bankId: string, passPercentage: number): Candidate | undefined {
  const questions = questionsOf(bankId);
  const auto = scoreAnswers(questions.filter((q) => q.section === "Theory"), draft.answers);
  const practical = Object.values(draft.practicalMarks).reduce((sum, mark) => sum + mark, 0);
  const maxTotal = questions.reduce((sum, q) => sum + q.marks, 0);
  const breakdown = buildBreakdown(auto.theory, practical, maxTotal, passPercentage);

  const updated = repo.candidates.update(draft.candidateId, {
    theoryMarks: breakdown.theory,
    practicalMarks: breakdown.practical,
    result: breakdown.passed ? "Pass" : "Fail",
    grade: breakdown.grade,
    attendance: "Present",
  });

  clearDraft(draft.batchId, draft.candidateId);
  if (updated) notify("Assessment Completed", `${updated.name} scored ${breakdown.percentage}%`, "success");
  return updated;
}

export function markAbsent(candidateId: string): void {
  repo.candidates.update(candidateId, { attendance: "Absent", result: "Fail", theoryMarks: 0, practicalMarks: 0 });
}

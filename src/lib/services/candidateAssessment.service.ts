import { repo } from "./repositories";
import { banksFor, questionsOf } from "./questionBank.service";
import { needsPractical, needsTheory } from "./fieldwork.service";
import type { Batch, BatchSections, Candidate, CandidateStage, PracticalTaskState, Question } from "@/types";

export interface AssessmentSet {
  theory: Question[];
  practical: Question[];
  viva: Question[];
  bankName: string;
  vivaMaxMarks: number;
}

/** Theory, practical and viva come from the batch's active question bank. */
export function assessmentSetFor(batch: Batch): AssessmentSet {
  const bank = banksFor(batch.qpId).find((item) => item.status === "Active");
  const questions = bank ? questionsOf(bank.id) : [];
  const viva = questions.filter((q) => q.type === "Viva");
  return {
    theory: questions.filter((q) => q.section === "Theory" && q.type !== "Viva"),
    practical: questions.filter((q) => q.section === "Practical" && q.type !== "Viva"),
    viva,
    bankName: bank ? `${bank.name} ${bank.version}` : "No active question bank",
    vivaMaxMarks: viva.reduce((sum, q) => sum + q.marks, 0),
  };
}

export function sectionsFor(batch: Batch, set: AssessmentSet): BatchSections {
  return {
    theory: needsTheory(batch) && set.theory.length > 0,
    practical: needsPractical(batch) && set.practical.length > 0,
    viva: set.viva.length > 0,
  };
}

export function theoryProgress(candidate: Candidate, questions: Question[]) {
  const answers = candidate.theoryAnswers ?? {};
  const answered = questions.filter((q) => (answers[q.id] ?? []).length > 0);
  return { answered: answered.length, total: questions.length, remaining: questions.length - answered.length };
}

export function taskState(candidate: Candidate, taskId: string): PracticalTaskState {
  return candidate.practicalTasks?.[taskId] ?? { status: "Not Started", evidence: [] };
}

export function practicalProgress(candidate: Candidate, tasks: Question[]) {
  const done = tasks.filter((task) => taskState(candidate, task.id).status === "Completed");
  return { done: done.length, total: tasks.length, remaining: tasks.length - done.length };
}

/** Everything still outstanding for one candidate, phrased for the assessor. */
export function missingFor(candidate: Candidate, sections: BatchSections, set: AssessmentSet): string[] {
  if (candidate.attendance === "Absent") return [];
  const missing: string[] = [];
  if (candidate.attendance !== "Present") missing.push("Attendance");
  if (!candidate.fieldPhoto) missing.push("Candidate photo");
  if (!candidate.fieldProof) missing.push("Candidate proof");

  if (sections.theory) {
    const answers = candidate.theoryAnswers ?? {};
    set.theory.forEach((question, index) => {
      if ((answers[question.id] ?? []).length === 0) missing.push(`Question ${index + 1}`);
    });
    if (candidate.theoryStatus !== "Completed" && missing.length === 0) missing.push("Theory confirmation");
  }

  if (sections.practical) {
    set.practical.forEach((task, index) => {
      if (taskState(candidate, task.id).status !== "Completed") missing.push(`Practical task ${index + 1}`);
    });
  }

  if (sections.viva && candidate.vivaStatus !== "Completed") missing.push("Viva");
  return missing;
}

export function candidateStage(candidate: Candidate, sections: BatchSections, set: AssessmentSet): CandidateStage {
  if (candidate.attendance === "Absent") return "Absent";
  if (candidate.completedAt) return "Completed";
  if (missingFor(candidate, sections, set).length === 0 && candidate.attendance === "Present") return "Completed";
  if (candidate.attendance === "Present" || candidate.fieldPhoto) return "In Progress";
  return "Pending";
}

/** Records the theory answer and keeps the candidate's theory status honest. */
export function saveTheoryAnswer(candidate: Candidate, questionId: string, value: string[]): void {
  const answers = { ...(candidate.theoryAnswers ?? {}) };
  if (value.length) answers[questionId] = value;
  else delete answers[questionId];
  repo.candidates.update(candidate.id, { theoryAnswers: answers, theoryStatus: "In Progress" });
}

export function toggleTheoryFlag(candidate: Candidate, questionId: string): void {
  const flags = candidate.theoryFlags ?? [];
  repo.candidates.update(candidate.id, {
    theoryFlags: flags.includes(questionId) ? flags.filter((id) => id !== questionId) : [...flags, questionId],
  });
}

export function completeTheory(candidate: Candidate, questions: Question[]): boolean {
  if (theoryProgress(candidate, questions).remaining > 0) return false;
  repo.candidates.update(candidate.id, { theoryStatus: "Completed", theoryCompletedAt: new Date().toISOString() });
  return true;
}

export function saveTask(candidate: Candidate, taskId: string, patch: Partial<PracticalTaskState>): void {
  const tasks = { ...(candidate.practicalTasks ?? {}) };
  tasks[taskId] = { ...taskState(candidate, taskId), ...patch };
  repo.candidates.update(candidate.id, { practicalTasks: tasks, practicalStatus: "In Progress" });
}

export function completePractical(candidate: Candidate, tasks: Question[]): boolean {
  if (practicalProgress(candidate, tasks).remaining > 0) return false;
  repo.candidates.update(candidate.id, { practicalStatus: "Completed", practicalCompletedAt: new Date().toISOString() });
  return true;
}

export function completeViva(candidate: Candidate, marks: number, maxMarks: number): boolean {
  if (!Number.isFinite(marks) || marks < 0 || marks > maxMarks) return false;
  repo.candidates.update(candidate.id, { vivaMarks: marks, vivaStatus: "Completed" });
  return true;
}

export function markAbsent(candidate: Candidate, reason: string): void {
  repo.candidates.update(candidate.id, {
    attendance: "Absent",
    absentReason: reason,
    result: "Fail",
    theoryMarks: 0,
    practicalMarks: 0,
    completedAt: new Date().toISOString(),
  });
}

/** Closes a candidate only when every applicable section is finished. */
export function completeCandidate(candidate: Candidate, sections: BatchSections, set: AssessmentSet): string[] {
  const missing = missingFor(candidate, sections, set);
  if (missing.length) return missing;
  repo.candidates.update(candidate.id, { completedAt: new Date().toISOString(), attendance: "Present" });
  return [];
}

export type ModuleKey = "theory" | "practical" | "viva";

/** Attendance, candidate photo and proof are one shared record across modules. */
export function identityComplete(candidate: Candidate): boolean {
  if (candidate.attendance === "Absent") return true;
  return candidate.attendance === "Present" && Boolean(candidate.fieldPhoto) && Boolean(candidate.fieldProof);
}

export function moduleDone(candidate: Candidate, module: ModuleKey): boolean {
  if (candidate.attendance === "Absent") return true;
  if (!identityComplete(candidate)) return false;
  if (module === "theory") return candidate.theoryStatus === "Completed";
  if (module === "practical") return candidate.practicalStatus === "Completed";
  return candidate.vivaStatus === "Completed";
}

export interface ModuleProgress {
  done: number;
  total: number;
  complete: boolean;
}

export function moduleProgress(candidates: Candidate[], module: ModuleKey): ModuleProgress {
  const done = candidates.filter((candidate) => moduleDone(candidate, module)).length;
  return { done, total: candidates.length, complete: candidates.length > 0 && done === candidates.length };
}

export function modulesFor(sections: BatchSections): ModuleKey[] {
  const modules: ModuleKey[] = [];
  if (sections.theory) modules.push("theory");
  if (sections.practical) modules.push("practical");
  if (sections.viva) modules.push("viva");
  return modules;
}

export const MODULE_LABELS: Record<ModuleKey, string> = {
  theory: "Theory Assessment",
  practical: "Practical Assessment",
  viva: "Viva Assessment",
};

export function modulesComplete(candidates: Candidate[], modules: ModuleKey[]): boolean {
  return modules.length > 0 && modules.every((module) => moduleProgress(candidates, module).complete);
}

export interface BlockingIssue {
  candidateId: string;
  candidateCode: string;
  module: ModuleKey | "identity";
  detail: string;
}

/** Exactly what stops the batch being submitted, pointing at the candidate. */
export function blockingIssues(candidates: Candidate[], sections: BatchSections, set: AssessmentSet): BlockingIssue[] {
  const issues: BlockingIssue[] = [];
  const modules = modulesFor(sections);

  candidates.forEach((candidate) => {
    if (candidate.attendance === "Absent") return;
    const base = { candidateId: candidate.id, candidateCode: candidate.candidateCode };

    if (candidate.attendance !== "Present") issues.push({ ...base, module: "identity", detail: "Attendance not marked" });
    if (!candidate.fieldPhoto) issues.push({ ...base, module: "identity", detail: "Candidate photo not captured" });
    if (!candidate.fieldProof) issues.push({ ...base, module: "identity", detail: "Candidate proof not captured" });

    if (modules.includes("theory") && candidate.theoryStatus !== "Completed") {
      const answers = candidate.theoryAnswers ?? {};
      const first = set.theory.findIndex((question) => (answers[question.id] ?? []).length === 0);
      issues.push({
        ...base, module: "theory",
        detail: first >= 0 ? `Theory question ${first + 1} not answered` : "Theory not completed",
      });
    }

    if (modules.includes("practical") && candidate.practicalStatus !== "Completed") {
      const first = set.practical.findIndex((task) => taskState(candidate, task.id).status !== "Completed");
      issues.push({
        ...base, module: "practical",
        detail: first >= 0 ? `Practical task ${first + 1} not completed` : "Practical not completed",
      });
    }

    if (modules.includes("viva") && candidate.vivaStatus !== "Completed") {
      issues.push({ ...base, module: "viva", detail: "Viva marks not recorded" });
    }
  });

  return issues;
}

export function batchProgress(candidates: Candidate[], sections: BatchSections, set: AssessmentSet) {
  const stages = candidates.map((candidate) => candidateStage(candidate, sections, set));
  return {
    total: candidates.length,
    completed: stages.filter((stage) => stage === "Completed").length,
    absent: stages.filter((stage) => stage === "Absent").length,
    inProgress: stages.filter((stage) => stage === "In Progress").length,
    pending: stages.filter((stage) => stage === "Pending").length,
    done: stages.filter((stage) => stage === "Completed" || stage === "Absent").length,
  };
}

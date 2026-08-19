import type { Candidate, Question } from "@/types";

export interface ScoreBreakdown {
  theory: number;
  practical: number;
  total: number;
  maxTotal: number;
  percentage: number;
  passed: boolean;
  grade: string;
}

export function gradeFor(percentage: number): string {
  if (percentage >= 85) return "A+";
  if (percentage >= 75) return "A";
  if (percentage >= 65) return "B";
  if (percentage >= 55) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

/** Marks a single answer sheet against the question definitions. */
export function scoreAnswers(questions: Question[], answers: Record<string, string[]>): { theory: number; practical: number } {
  let theory = 0;
  let practical = 0;
  for (const question of questions) {
    const given = answers[question.id] ?? [];
    const correct = question.correctAnswer;
    const isRight = given.length > 0 && given.length === correct.length && correct.every((c) => given.includes(c));
    const awarded = isRight ? question.marks : -Math.abs(question.negativeMarks || 0) * (given.length ? 1 : 0);
    if (question.section === "Practical") practical += awarded;
    else theory += awarded;
  }
  return { theory: Math.max(0, theory), practical: Math.max(0, practical) };
}

export function buildBreakdown(theory: number, practical: number, maxTotal: number, passPercentage: number): ScoreBreakdown {
  const total = theory + practical;
  const percentage = maxTotal ? Math.round((total / maxTotal) * 1000) / 10 : 0;
  return { theory, practical, total, maxTotal, percentage, passed: percentage >= passPercentage, grade: gradeFor(percentage) };
}

export function applyResult(candidate: Candidate, breakdown: ScoreBreakdown): Partial<Candidate> {
  return {
    theoryMarks: breakdown.theory,
    practicalMarks: breakdown.practical,
    result: breakdown.passed ? "Pass" : "Fail",
    grade: breakdown.grade,
  };
}

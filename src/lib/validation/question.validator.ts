import { duplicates, required, type RowIssue } from "./rules";
import type { QuestionType } from "@/types";

export const QUESTION_TYPES: QuestionType[] = [
  "MCQ", "MultiSelect", "TrueFalse", "FillBlank", "Match", "Sequence",
  "Image", "Audio", "Video", "PracticalObservation", "Viva", "Descriptive",
];

export interface QuestionRow {
  code?: string;
  type?: string;
  section?: string;
  text?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: string;
  marks?: string | number;
  negativeMarks?: string | number;
  difficulty?: string;
  language?: string;
  explanation?: string;
}

const NEEDS_OPTIONS: QuestionType[] = ["MCQ", "MultiSelect", "TrueFalse", "Match", "Sequence"];

export function validateQuestionRows(rows: QuestionRow[], existingCodes: string[] = []): RowIssue[] {
  const issues: RowIssue[] = [];
  const dupCodes = duplicates(rows, (r) => r.code ?? "");
  const dupText = duplicates(rows, (r) => (r.text ?? "").slice(0, 120));

  rows.forEach((row, index) => {
    const push = (field: string, message: string, severity: RowIssue["severity"] = "error") =>
      issues.push({ row: index, field, message, severity });

    if (!required(row.text)) push("text", "Question text is required");
    if (row.code && dupCodes.has(row.code.toLowerCase())) push("code", "Duplicate question code in this file");
    if (row.code && existingCodes.includes(row.code)) push("code", "Question code already exists in this bank");
    if (row.text && dupText.has(row.text.slice(0, 120).toLowerCase())) push("text", "Duplicate question text", "warning");

    const type = (row.type ?? "MCQ") as QuestionType;
    if (!QUESTION_TYPES.includes(type)) push("type", "Unsupported question type");

    if (NEEDS_OPTIONS.includes(type)) {
      const options = [row.optionA, row.optionB, row.optionC, row.optionD].filter(required);
      if (options.length < 2) push("options", "At least two options are required");
      if (!required(row.correctAnswer)) push("correctAnswer", "Mark the correct answer");
    }

    const marks = Number(row.marks ?? 1);
    if (Number.isNaN(marks) || marks <= 0) push("marks", "Marks must be a positive number");
    const negative = Number(row.negativeMarks ?? 0);
    if (Number.isNaN(negative) || negative < 0) push("negativeMarks", "Negative marks cannot be below zero");
  });

  return issues;
}

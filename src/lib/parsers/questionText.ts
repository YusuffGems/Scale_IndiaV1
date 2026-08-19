import type { ParsedTable } from "./types";

const QUESTION_START = /^\s*(?:Q\s*[-.)]?\s*)?(\d{1,3})\s*[.)\-:]\s*(.+)$/i;
const OPTION_LINE = /^\s*\(?([A-Da-d1-4])\)?\s*[.)\-:]\s*(.+)$/;
const ANSWER_LINE = /^\s*(?:ans(?:wer)?|correct)\s*[:\-]?\s*\(?([A-Da-d1-4])\)?/i;
const MARKS_LINE = /^\s*marks?\s*[:\-]\s*(\d+(?:\.\d+)?)/i;

const OPTION_KEYS = ["A", "B", "C", "D"];

/**
 * Converts free-form question text (from TXT, DOC, DOCX or PDF) into rows that
 * match the bulk question upload shape.
 */
export function questionsFromText(text: string): ParsedTable {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const rows: ParsedTable = [];
  let current: Record<string, string> | null = null;
  let optionIndex = 0;

  const commit = () => {
    if (current && current.text) rows.push(current);
    current = null;
    optionIndex = 0;
  };

  for (const line of lines) {
    const question = QUESTION_START.exec(line);
    const option = OPTION_LINE.exec(line);
    const answer = ANSWER_LINE.exec(line);
    const marks = MARKS_LINE.exec(line);

    if (answer && current) {
      const key = answer[1].toUpperCase();
      current.correctAnswer = /\d/.test(key) ? OPTION_KEYS[Number(key) - 1] ?? key : key;
      continue;
    }
    if (marks && current) {
      current.marks = marks[1];
      continue;
    }
    if (option && current && optionIndex < 4) {
      const key = OPTION_KEYS[optionIndex];
      current[`option${key}`] = option[2].trim();
      optionIndex += 1;
      continue;
    }
    if (question) {
      commit();
      current = {
        code: `Q${question[1].padStart(3, "0")}`,
        type: "MCQ",
        section: "Theory",
        text: question[2].trim(),
        marks: "1",
        negativeMarks: "0",
        difficulty: "Medium",
        language: "English",
      };
      continue;
    }
    if (current && !option) current.text = `${current.text} ${line}`.trim();
  }
  commit();

  return rows.map((row) => ({
    ...row,
    type: row.optionA ? row.type : "Descriptive",
  }));
}

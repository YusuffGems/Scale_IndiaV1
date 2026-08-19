"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { FileDrop } from "@/components/ui/FileDrop";
import { Button } from "@/components/ui/Button";
import { downloadTemplate } from "@/lib/export/tabular";
import { parseFile, SUPPORTED_IMPORT_EXTENSIONS } from "@/lib/parsers";
import { validateQuestionRows, type QuestionRow } from "@/lib/validation/question.validator";
import { issuesByRow } from "@/lib/validation/candidate.validator";
import type { RowIssue } from "@/lib/validation/rules";
import type { Question } from "@/types";

const TEMPLATE_HEADERS = ["code", "type", "section", "text", "optionA", "optionB", "optionC", "optionD", "correctAnswer", "marks", "negativeMarks", "difficulty", "language", "explanation"];

const TEMPLATE_SAMPLE = [{
  code: "Q001", type: "MCQ", section: "Theory", text: "Which tool marks the cutting line on leather?",
  optionA: "Marking awl", optionB: "Edge creaser", optionC: "Skiving knife", optionD: "Bone folder",
  correctAnswer: "A", marks: "2", negativeMarks: "0", difficulty: "Medium", language: "English", explanation: "",
}];

interface Props {
  existingCodes: string[];
  onImport: (rows: Omit<Question, "id" | "createdAt" | "updatedAt" | "bankId">[]) => void;
}

export function QuestionImportPanel({ existingCodes, onImport }: Props) {
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [issues, setIssues] = useState<RowIssue[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    setFileName(file.name);
    const result = await parseFile(file);
    setNote(result.note ?? null);
    const parsed = result.rows as QuestionRow[];
    setRows(parsed);
    setIssues(validateQuestionRows(parsed, existingCodes));
  };

  const map = issuesByRow(issues);
  const errorRows = new Set(issues.filter((i) => i.severity === "error").map((i) => i.row));
  const validRows = rows.filter((_, index) => !errorRows.has(index));

  const commit = () => {
    onImport(
      validRows.map((row) => ({
        code: row.code ?? "",
        type: (row.type ?? "MCQ") as Question["type"],
        section: (row.section === "Practical" ? "Practical" : "Theory") as Question["section"],
        text: row.text ?? "",
        options: ["A", "B", "C", "D"]
          .map((key, index) => ({ key, text: [row.optionA, row.optionB, row.optionC, row.optionD][index] ?? "" }))
          .filter((option) => option.text),
        correctAnswer: (row.correctAnswer ?? "").split(/[,\s]+/).filter(Boolean).map((value) => value.toUpperCase()),
        explanation: row.explanation ?? "",
        difficulty: (row.difficulty as Question["difficulty"]) ?? "Medium",
        marks: Number(row.marks ?? 1),
        negativeMarks: Number(row.negativeMarks ?? 0),
        language: row.language ?? "English",
        attachments: [],
      })),
    );
    setRows([]);
    setIssues([]);
    setFileName(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-500 dark:text-ink-300">
          Drop a file to build questions automatically. Supported: {SUPPORTED_IMPORT_EXTENSIONS.join(", ").toUpperCase()}.
        </p>
        <Button variant="outline" size="sm" onClick={() => downloadTemplate(TEMPLATE_HEADERS, TEMPLATE_SAMPLE, "question_bank_template.xlsx")}>
          Download Excel template
        </Button>
      </div>

      <FileDrop
        accept=".txt,.doc,.docx,.pdf,.xlsx,.xls,.csv,.json,.xml"
        hint="Numbered questions with lettered options are detected automatically in text files"
        onFiles={handleFiles}
      />

      {note ? (
        <p className="flex items-start gap-2 rounded-lg bg-brand-yellow/15 px-3 py-2 text-xs text-[#8a6b00]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {note}
        </p>
      ) : null}

      {rows.length ? (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-canvas px-4 py-3 text-sm dark:bg-ink-900/60">
            <span className="font-medium text-ink-900 dark:text-white">{fileName}</span>
            <span className="text-ink-500">{rows.length} parsed</span>
            <span className="flex items-center gap-1 text-[#4b7a1f]"><CheckCircle2 size={14} /> {validRows.length} ready</span>
            {errorRows.size ? <span className="flex items-center gap-1 text-brand-red"><AlertTriangle size={14} /> {errorRows.size} need fixing</span> : null}
            <Button size="sm" className="ml-auto" disabled={!validRows.length} onClick={commit}>
              Import {validRows.length} questions
            </Button>
          </div>

          <div className="max-h-[420px] overflow-auto rounded-xl border border-line dark:border-ink-700">
            <table className="w-full min-w-[720px] text-xs">
              <thead className="sticky top-0 bg-canvas text-left dark:bg-ink-900">
                <tr className="text-[10px] uppercase tracking-wide text-ink-500">
                  <th className="px-3 py-2">SL</th>
                  <th className="px-3 py-2">Code</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Question</th>
                  <th className="px-3 py-2">Answer</th>
                  <th className="px-3 py-2">Marks</th>
                  <th className="px-3 py-2">Validation</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const rowIssues = map.get(index) ?? [];
                  return (
                    <tr key={index} className={`border-t border-line dark:border-ink-700 ${rowIssues.some((i) => i.severity === "error") ? "bg-brand-red/5" : ""}`}>
                      <td className="px-3 py-2 font-mono text-ink-300">{index + 1}</td>
                      <td className="px-3 py-2 font-mono">{row.code}</td>
                      <td className="px-3 py-2">{row.type}</td>
                      <td className="max-w-[280px] truncate px-3 py-2">{row.text}</td>
                      <td className="px-3 py-2">{row.correctAnswer}</td>
                      <td className="px-3 py-2">{row.marks}</td>
                      <td className="px-3 py-2 text-[11px]">
                        {rowIssues.length === 0 ? <span className="text-[#4b7a1f]">Ready</span> : rowIssues.map((issue) => (
                          <p key={issue.field + issue.message} className={issue.severity === "error" ? "text-brand-red" : "text-[#8a6b00]"}>{issue.message}</p>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}

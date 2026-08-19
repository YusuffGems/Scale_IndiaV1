"use client";

import type { CandidateRow } from "@/lib/validation/candidate.validator";
import type { RowIssue } from "@/lib/validation/rules";
import { Trash2 } from "lucide-react";

const FIELDS: { key: keyof CandidateRow; label: string; width?: string }[] = [
  { key: "batchId", label: "Batch ID" },
  { key: "candidateId", label: "Candidate ID" },
  { key: "candidateName", label: "Candidate Name", width: "180px" },
  { key: "gender", label: "Gender" },
  { key: "aadhaarLast4", label: "Aadhaar (last 4)" },
  { key: "mobile", label: "Mobile" },
  { key: "qpCode", label: "QP Code" },
  { key: "centreName", label: "Centre" },
  { key: "trainingPartner", label: "Training Partner" },
  { key: "district", label: "District" },
  { key: "state", label: "State" },
  { key: "scheme", label: "Scheme" },
  { key: "assessorId", label: "Assessor ID" },
  { key: "assessmentDate", label: "Assessment Date" },
  { key: "startTime", label: "Start" },
  { key: "endTime", label: "End" },
  { key: "batchStatus", label: "Batch Status" },
];

interface Props {
  rows: CandidateRow[];
  issues: Map<number, RowIssue[]>;
  onEdit: (index: number, field: keyof CandidateRow, value: string) => void;
  onDelete: (index: number) => void;
}

/** Errors are fixed here, in the portal - the source Excel is never re-edited. */
export function CandidatePreviewTable({ rows, issues, onEdit, onDelete }: Props) {
  return (
    <div className="max-h-[520px] overflow-auto rounded-xl border border-line dark:border-ink-700">
      <table className="w-full min-w-[1400px] text-xs">
        <thead className="sticky top-0 z-10 bg-canvas text-left dark:bg-ink-900">
          <tr className="text-[10px] uppercase tracking-wide text-ink-500">
            <th className="w-12 px-3 py-2">SL</th>
            {FIELDS.map((field) => (
              <th key={field.key} style={{ minWidth: field.width ?? "120px" }} className="px-2 py-2">{field.label}</th>
            ))}
            <th className="w-56 px-3 py-2">Validation</th>
            <th className="w-12 px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const rowIssues = issues.get(index) ?? [];
            const hasError = rowIssues.some((issue) => issue.severity === "error");
            const fieldError = (field: string) => rowIssues.find((issue) => issue.field === field);
            return (
              <tr key={index} className={`border-t border-line dark:border-ink-700 ${hasError ? "bg-brand-red/5" : ""}`}>
                <td className="px-3 py-1.5 font-mono text-ink-300">{index + 1}</td>
                {FIELDS.map((field) => {
                  const error = fieldError(field.key as string);
                  return (
                    <td key={field.key} className="px-1 py-1">
                      <input
                        value={(row[field.key] as string) ?? ""}
                        onChange={(e) => onEdit(index, field.key, e.target.value)}
                        aria-label={`${field.label} row ${index + 1}`}
                        className={`h-8 w-full rounded border px-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:bg-ink-900 ${
                          error ? "border-brand-red bg-brand-red/5" : "border-transparent hover:border-line focus:border-brand-blue"
                        }`}
                      />
                    </td>
                  );
                })}
                <td className="px-3 py-1.5">
                  {rowIssues.length === 0 ? (
                    <span className="text-[11px] text-[#4b7a1f]">Ready to import</span>
                  ) : (
                    rowIssues.map((issue) => (
                      <p key={issue.field + issue.message} className={`text-[11px] ${issue.severity === "error" ? "text-brand-red" : "text-[#8a6b00]"}`}>
                        {issue.message}
                      </p>
                    ))
                  )}
                </td>
                <td className="px-3 py-1.5">
                  <button onClick={() => onDelete(index)} aria-label={`Remove row ${index + 1}`} className="rounded p-1 text-ink-300 hover:bg-brand-red/10 hover:text-brand-red">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const TEMPLATE_FIELDS = FIELDS;

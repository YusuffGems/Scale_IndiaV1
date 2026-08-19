"use client";

import type { Candidate } from "@/types";

/** Candidates already imported against the batch being scheduled. */
export function CandidatePreview({ candidates }: { candidates: Candidate[] }) {
  if (candidates.length === 0) {
    return <p className="mt-4 rounded-lg bg-brand-yellow/15 px-3 py-2 text-xs text-[#8a6b00]">This batch has no candidates yet.</p>;
  }

  return (
    <div className="mt-4">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        Candidate preview · {candidates.length} imported
      </p>
      <div className="max-h-56 overflow-auto rounded-xl border border-line dark:border-ink-700">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-canvas text-left dark:bg-ink-900">
            <tr className="text-[10px] uppercase tracking-wide text-ink-500">
              <th className="px-3 py-2">SL</th>
              <th className="px-3 py-2">Candidate ID</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Mobile</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, index) => (
              <tr key={candidate.id} className="border-t border-line dark:border-ink-700">
                <td className="px-3 py-1.5 font-mono text-ink-300">{index + 1}</td>
                <td className="px-3 py-1.5 font-mono">{candidate.candidateCode}</td>
                <td className="px-3 py-1.5">{candidate.name}</td>
                <td className="px-3 py-1.5">{candidate.mobile}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

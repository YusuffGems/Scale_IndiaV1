import { repo } from "@/lib/services/repositories";
import { candidatesOf, listBatches } from "@/lib/services/batch.service";
import type { Batch, Candidate } from "@/types";

export interface BatchRoll {
  batch: Batch;
  candidates: Candidate[];
  qpName: string;
  qpCode: string;
  assessorName: string;
  present: number;
  absent: number;
  passed: number;
  failed: number;
}

/** One pass over the data, reused by every report definition. */
export function collectRolls(): BatchRoll[] {
  return listBatches().map((batch) => {
    const candidates = candidatesOf(batch.id);
    const qp = repo.qps.find(batch.qpId);
    const assessor = repo.users.find(batch.assessorId);
    return {
      batch,
      candidates,
      qpName: qp?.name ?? "Unmapped",
      qpCode: qp?.code ?? "—",
      assessorName: assessor ? `${assessor.firstName} ${assessor.lastName}` : "Unassigned",
      present: candidates.filter((c) => c.attendance === "Present").length,
      absent: candidates.filter((c) => c.attendance === "Absent").length,
      passed: candidates.filter((c) => c.result === "Pass").length,
      failed: candidates.filter((c) => c.result === "Fail").length,
    };
  });
}

type Row = Record<string, string | number>;

/** Groups batch rolls by any batch attribute and totals the candidate figures. */
export function groupRolls(rolls: BatchRoll[], label: string, keyOf: (roll: BatchRoll) => string): Row[] {
  const map = new Map<string, Row>();
  rolls.forEach((roll) => {
    const key = keyOf(roll) || "Not specified";
    const current = (map.get(key) ?? {
      [label]: key, batches: 0, candidates: 0, present: 0, absent: 0, passed: 0, failed: 0,
    }) as Row;
    current.batches = Number(current.batches) + 1;
    current.candidates = Number(current.candidates) + roll.candidates.length;
    current.present = Number(current.present) + roll.present;
    current.absent = Number(current.absent) + roll.absent;
    current.passed = Number(current.passed) + roll.passed;
    current.failed = Number(current.failed) + roll.failed;
    map.set(key, current);
  });
  return Array.from(map.values()).map((row) => ({
    ...row,
    passPercentage: Number(row.candidates) ? Math.round((Number(row.passed) / Number(row.candidates)) * 1000) / 10 : 0,
  }));
}

export function groupColumns(label: string) {
  return [
    { header: label, value: (r: Row) => String(r[label] ?? "") },
    { header: "Batches", value: (r: Row) => Number(r.batches) },
    { header: "Candidates", value: (r: Row) => Number(r.candidates) },
    { header: "Present", value: (r: Row) => Number(r.present) },
    { header: "Absent", value: (r: Row) => Number(r.absent) },
    { header: "Passed", value: (r: Row) => Number(r.passed) },
    { header: "Failed", value: (r: Row) => Number(r.failed) },
    { header: "Pass %", value: (r: Row) => Number(r.passPercentage) },
  ];
}

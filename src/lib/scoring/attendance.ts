import type { Candidate } from "@/types";

export interface AttendanceSummary {
  registered: number;
  present: number;
  absent: number;
  incomplete: number;
  pending: number;
  percentage: number;
}

export function summariseAttendance(candidates: Candidate[]): AttendanceSummary {
  const registered = candidates.length;
  const present = candidates.filter((c) => c.attendance === "Present").length;
  const absent = candidates.filter((c) => c.attendance === "Absent").length;
  const incomplete = candidates.filter((c) => c.attendance === "Incomplete").length;
  const pending = candidates.filter((c) => c.attendance === "Pending").length;
  return {
    registered,
    present,
    absent,
    incomplete,
    pending,
    percentage: registered ? Math.round((present / registered) * 1000) / 10 : 0,
  };
}

export interface BatchSummary extends AttendanceSummary {
  completed: number;
  passed: number;
  failed: number;
  pendingVerification: number;
}

export function summariseBatch(candidates: Candidate[]): BatchSummary {
  const base = summariseAttendance(candidates);
  return {
    ...base,
    completed: candidates.filter((c) => c.result !== "Pending").length,
    passed: candidates.filter((c) => c.result === "Pass").length,
    failed: candidates.filter((c) => c.result === "Fail").length,
    pendingVerification: candidates.filter((c) => c.result === "Pending").length,
  };
}

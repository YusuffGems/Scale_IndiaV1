import { repo } from "./repositories";
import { dayBucket, parseDay } from "@/lib/utils/date";
import { assessmentKey } from "@/lib/utils/id";
import { notify } from "./notification.service";
import type { AssessmentType, Batch, BatchStatus, Candidate, User } from "@/types";
import { summariseBatch } from "@/lib/scoring/attendance";

/** Batches move buckets from their assessment date unless they are locked or held. */
export function derivedStatus(batch: Batch): BatchStatus {
  if (batch.status === "Locked" || batch.status === "Postponed" || batch.status === "Ongoing") return batch.status;
  const bucket = dayBucket(batch.assessmentDate);
  if (bucket === "today") return batch.status === "Completed" ? "Completed" : "Today";
  if (bucket === "past") return "Completed";
  return "Upcoming";
}

export function listBatches(): Batch[] {
  return repo.batches.all().map((batch) => ({ ...batch, status: derivedStatus(batch) }));
}

export function batchesFor(user: User | null): Batch[] {
  const all = listBatches();
  if (!user) return [];
  if (user.role === "ASSESSOR") return all.filter((b) => b.assessorId === user.id);
  return all;
}

export function candidatesOf(batchId: string): Candidate[] {
  return repo.candidates.where((c) => c.batchId === batchId);
}

export interface ScheduleRequest {
  assessorId: string;
  assessmentDate: string;
  startTime: string;
  endTime: string;
  assessmentType: AssessmentType;
  jobRole: string;
  awardingBody: string;
  eligibleCandidates: number;
}

/**
 * Puts a batch on the calendar. The assessment ID is issued once and kept for
 * the life of the batch, so evidence captured in the field stays traceable.
 */
export function scheduleBatch(batchId: string, request: ScheduleRequest): Batch | undefined {
  const batch = repo.batches.find(batchId);
  if (!batch) return undefined;

  const updated = repo.batches.update(batchId, {
    ...request,
    assessmentId: batch.assessmentId ?? assessmentKey(parseDay(request.assessmentDate) ?? new Date()),
    candidateCount: candidatesOf(batchId).length,
    status: "Upcoming",
    postponedReason: undefined,
  });

  if (updated) {
    notify(
      "Assessment Scheduled",
      `${updated.batchCode} · ${updated.assessmentId} scheduled for ${updated.assessmentDate}`,
      "success",
      `/batches/${updated.id}`,
    );
  }
  return updated;
}

export function postponeBatch(batchId: string, reason: string): Batch | undefined {
  return repo.batches.update(batchId, { status: "Postponed", postponedReason: reason });
}

export function lockBatch(batchId: string): void {
  const batch = repo.batches.update(batchId, { status: "Locked", lockedAt: new Date().toISOString() });
  if (batch) notify("Assessment Locked", `${batch.batchCode} has been locked`, "warning");
}

export function unlockBatch(batchId: string): void {
  repo.batches.update(batchId, { status: "Completed", lockedAt: undefined });
}

export function batchStats(batchId: string) {
  const candidates = candidatesOf(batchId);
  const batch = repo.batches.find(batchId);
  const summary = summariseBatch(candidates);
  return {
    ...summary,
    documentsUploaded: batch?.documents.length ?? 0,
    photosCaptured: batch?.photos.length ?? 0,
    attendanceUploaded: Boolean(batch?.signedAttendanceFile),
    locked: batch?.status === "Locked",
  };
}

export function statusCounts(batches: Batch[]): Record<string, number> {
  return batches.reduce<Record<string, number>>((acc, batch) => {
    acc[batch.status] = (acc[batch.status] ?? 0) + 1;
    return acc;
  }, {});
}

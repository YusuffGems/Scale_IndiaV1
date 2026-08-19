import type { Batch, User } from "@/types";
import { toISODay } from "@/lib/utils/date";

export interface ScheduleInput {
  assessorId: string;
  assessmentDate: string;
  startTime: string;
  endTime: string;
  eligibleCandidates: number;
  jobRole: string;
  awardingBody: string;
}

export interface ScheduleContext {
  batch?: Batch;
  assessor?: User;
  candidateCount: number;
  /** Every other batch already scheduled, used for the assessor clash check. */
  otherBatches: Batch[];
}

export type ScheduleErrors = Partial<Record<keyof ScheduleInput | "batchCode", string>>;

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** Everything that must hold before a batch can be put on the calendar. */
export function validateSchedule(input: ScheduleInput, context: ScheduleContext): ScheduleErrors {
  const errors: ScheduleErrors = {};
  const { batch, assessor, candidateCount, otherBatches } = context;

  if (!batch) {
    errors.batchCode = "No batch matches that ID. Import its candidates first.";
    return errors;
  }
  if (batch.status === "Locked") errors.batchCode = "This batch is locked and cannot be rescheduled.";
  if (candidateCount === 0) errors.batchCode = "This batch has no candidates yet.";

  if (!input.assessorId) errors.assessorId = "Select an assessor.";
  else if (!assessor) errors.assessorId = "That assessor no longer exists.";
  else if (assessor.status !== "Active") errors.assessorId = "That assessor is inactive.";
  else if (!assessor.allowAllQps && !assessor.qpIds.includes(batch.qpId)) {
    errors.assessorId = "This assessor is not approved for the batch's qualification pack.";
  }

  if (!input.assessmentDate) errors.assessmentDate = "Choose an assessment date.";
  else if (input.assessmentDate < toISODay(new Date())) errors.assessmentDate = "The assessment date cannot be in the past.";

  if (!input.startTime || !input.endTime) errors.endTime = "Set both a start and an end time.";
  else if (input.endTime <= input.startTime) errors.endTime = "The end time must be after the start time.";

  if (!errors.assessorId && !errors.assessmentDate && !errors.endTime) {
    const clash = otherBatches.find((other) =>
      other.id !== batch.id &&
      other.assessorId === input.assessorId &&
      other.assessmentDate === input.assessmentDate &&
      other.status !== "Postponed" &&
      overlaps(input.startTime, input.endTime, other.startTime, other.endTime));
    if (clash) errors.assessorId = `This assessor already has ${clash.batchCode} in that time slot.`;
  }

  if (!Number.isFinite(input.eligibleCandidates) || input.eligibleCandidates < 1) {
    errors.eligibleCandidates = "At least one candidate must be eligible.";
  } else if (input.eligibleCandidates > candidateCount) {
    errors.eligibleCandidates = `Cannot exceed the ${candidateCount} candidates in this batch.`;
  }

  if (!input.jobRole.trim()) errors.jobRole = "Enter the job role.";
  if (!input.awardingBody.trim()) errors.awardingBody = "Enter the awarding body.";

  return errors;
}

export function hasErrors(errors: ScheduleErrors): boolean {
  return Object.keys(errors).length > 0;
}

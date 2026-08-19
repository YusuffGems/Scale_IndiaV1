import { repo } from "./repositories";
import { notify } from "./notification.service";
import { candidatesOf } from "./batch.service";
import { assessmentKey, uid } from "@/lib/utils/id";
import { parseDay } from "@/lib/utils/date";
import type { AssessmentType, Batch, BatchSections, Candidate, CaptureKind, CaptureRecord, Fieldwork, GeoStamp, User } from "@/types";

const EMPTY: Fieldwork = { finalPhotos: [], finalVideos: [] };

export function fieldworkOf(batch: Batch): Fieldwork {
  return { ...EMPTY, ...(batch.fieldwork ?? {}) };
}

export function patchFieldwork(batchId: string, patch: Partial<Fieldwork>): Batch | undefined {
  const batch = repo.batches.find(batchId);
  if (!batch) return undefined;
  return repo.batches.update(batchId, { fieldwork: { ...fieldworkOf(batch), ...patch } });
}

/** Batches created before the field workflow get their assessment ID on first open. */
export function ensureAssessmentId(batch: Batch): string {
  if (batch.assessmentId) return batch.assessmentId;
  const generated = assessmentKey(parseDay(batch.assessmentDate) ?? new Date());
  repo.batches.update(batch.id, { assessmentId: generated });
  return generated;
}

export function assessmentTypeOf(batch: Batch): AssessmentType {
  return batch.assessmentType ?? "Theory + Practical";
}

export function needsTheory(batch: Batch): boolean {
  return assessmentTypeOf(batch) !== "Practical Only";
}

export function needsPractical(batch: Batch): boolean {
  return assessmentTypeOf(batch) !== "Theory Only";
}

interface CaptureInput {
  kind: CaptureKind;
  file: { name: string; type: string; size: number };
  dataUrl?: string;
  /** Present for videos and uploaded documents; written to the media store. */
  blob?: Blob;
  geo: GeoStamp;
  batch: Batch;
  assessor: User | null;
  candidate?: Candidate;
}

export function buildCapture({ kind, file, dataUrl, blob, geo, batch, assessor, candidate }: CaptureInput): CaptureRecord {
  const id = uid("cap");
  return {
    id,
    kind,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    dataUrl,
    blobKey: blob ? id : undefined,
    stored: Boolean(dataUrl || blob),
    geo,
    batchId: batch.id,
    assessmentId: ensureAssessmentId(batch),
    assessorId: assessor?.id ?? "",
    assessorCode: assessor?.assessorCode ?? "",
    candidateId: candidate?.id,
    candidateCode: candidate?.candidateCode,
  };
}

/**
 * Writes a capture, dropping the inline copy if browser storage rejects it.
 * The metadata is always kept so the audit trail stays complete.
 */
export function persistCapture(record: CaptureRecord, write: (record: CaptureRecord) => void): CaptureRecord {
  try {
    write(record);
    return record;
  } catch {
    const metaOnly = { ...record, dataUrl: undefined, stored: false };
    write(metaOnly);
    return metaOnly;
  }
}

export function verificationDone(batch: Batch): boolean {
  const work = fieldworkOf(batch);
  return Boolean(work.location && work.centrePhoto && work.assessorSelfie);
}

/**
 * A candidate is closed when marked absent, or present with identity captured
 * and every module the batch runs finished. Nothing else has to be stamped.
 */
export function candidateDone(candidate: Candidate, sections: BatchSections): boolean {
  if (candidate.attendance === "Absent") return true;
  if (candidate.attendance !== "Present") return false;
  if (!candidate.fieldPhoto || !candidate.fieldProof) return false;
  if (sections.theory && candidate.theoryStatus !== "Completed") return false;
  if (sections.practical && candidate.practicalStatus !== "Completed") return false;
  if (sections.viva && candidate.vivaStatus !== "Completed") return false;
  return true;
}

export interface ChecklistItem {
  label: string;
  done: boolean;
  applicable: boolean;
}

export interface ChecklistSection {
  title: string;
  items: ChecklistItem[];
}

/**
 * The final check, grouped by section. Only sections configured for the batch
 * are returned, so a Theory Only batch never shows practical or viva.
 */
export function batchChecklist(batch: Batch, candidates: Candidate[], sections: BatchSections): ChecklistSection[] {
  const work = fieldworkOf(batch);
  const present = candidates.filter((c) => c.attendance === "Present");
  const every = (predicate: (candidate: Candidate) => boolean) => present.every(predicate);

  return [
    {
      title: "Batch verification",
      items: [
        { label: "Location", done: Boolean(work.location), applicable: true },
        { label: "Centre photo", done: Boolean(work.centrePhoto), applicable: true },
        { label: "Assessor selfie", done: Boolean(work.assessorSelfie), applicable: true },
      ],
    },
    {
      title: "Candidates",
      items: [
        { label: "Candidate attendance", done: candidates.every((c) => c.attendance === "Present" || c.attendance === "Absent"), applicable: true },
        { label: "Candidate photos", done: every((c) => Boolean(c.fieldPhoto)), applicable: true },
        { label: "Candidate proofs", done: every((c) => Boolean(c.fieldProof)), applicable: true },
        { label: "All candidates closed", done: candidates.length > 0 && candidates.every((c) => candidateDone(c, sections)), applicable: true },
      ],
    },
    {
      title: "Theory",
      items: [
        { label: "All candidates", done: every((c) => c.theoryStatus === "Completed"), applicable: sections.theory },
        { label: "All questions completed", done: every((c) => c.theoryStatus === "Completed"), applicable: sections.theory },
      ],
    },
    {
      title: "Practical",
      items: [
        { label: "All candidates", done: every((c) => c.practicalStatus === "Completed"), applicable: sections.practical },
        { label: "All required tasks completed", done: every((c) => c.practicalStatus === "Completed"), applicable: sections.practical },
      ],
    },
    {
      title: "Viva",
      items: [{ label: "All candidates", done: every((c) => c.vivaStatus === "Completed"), applicable: sections.viva }],
    },
    {
      title: "Final evidence",
      items: [
        { label: "Photos", done: work.finalPhotos.length > 0, applicable: true },
        { label: "Videos", done: work.finalVideos.length > 0, applicable: true },
        { label: "Signed attendance sheet", done: Boolean(work.signedAttendance), applicable: true },
      ],
    },
  ].map((section) => ({ ...section, items: section.items.filter((item) => item.applicable) }))
    .filter((section) => section.items.length > 0);
}

export function checklistReady(sections: ChecklistSection[]): boolean {
  return sections.every((section) => section.items.every((item) => item.done));
}

export function lockFieldBatch(batchId: string): void {
  const at = new Date().toISOString();
  patchFieldwork(batchId, { lockedAt: at });
  const batch = repo.batches.update(batchId, { status: "Locked", lockedAt: at });
  if (batch) notify("Assessment Locked", `${batch.batchCode} locked by the assessor`, "warning", `/evidence?batch=${batch.id}`);
}

export interface AssessorStats {
  today: number;
  pending: number;
  completed: number;
  thisMonth: number;
}

export function assessorStats(batches: Batch[]): AssessorStats {
  const month = new Date().toISOString().slice(0, 7);
  return {
    today: batches.filter((b) => b.status === "Today" || b.status === "Ongoing").length,
    pending: batches.filter((b) => b.status === "Upcoming" || b.status === "Postponed" || b.status === "Today" || b.status === "Ongoing").length,
    completed: batches.filter((b) => b.status === "Locked").length,
    thisMonth: batches.filter((b) => b.status === "Locked" && b.assessmentDate.startsWith(month)).length,
  };
}

/** Every capture the assessor made for a batch, flattened for the admin evidence view. */
export function capturesOf(batch: Batch): CaptureRecord[] {
  const work = fieldworkOf(batch);
  const candidateCaptures = candidatesOf(batch.id).flatMap((c) => [
    ...([c.fieldPhoto, c.fieldProof].filter(Boolean) as CaptureRecord[]),
    ...Object.values(c.practicalTasks ?? {}).flatMap((task) => task.evidence),
  ]);
  return [
    work.centrePhoto, work.assessorSelfie, work.signedAttendance,
    ...work.finalPhotos, ...work.finalVideos, ...candidateCaptures,
  ].filter(Boolean) as CaptureRecord[];
}

import type { GeoStamp } from "./common";

export type AssessmentType = "Theory Only" | "Practical Only" | "Theory + Practical";

export type CaptureKind = "centre-photo" | "assessor-selfie" | "candidate-photo" | "candidate-proof" | "practical-evidence" | "final-photo" | "final-video" | "signed-attendance";

/**
 * Every file the assessor captures. Metadata travels with the file so the
 * super admin can audit who captured what, where and when.
 */
export interface CaptureRecord {
  id: string;
  kind: CaptureKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  /** Inline data URL. Images only — used for thumbnails. */
  dataUrl?: string;
  /** Key into the media store. Videos and large files are kept there. */
  blobKey?: string;
  stored: boolean;
  geo: GeoStamp;
  batchId: string;
  assessmentId: string;
  assessorId: string;
  assessorCode: string;
  candidateId?: string;
  candidateCode?: string;
}

/** Everything the assessor records in the field for one batch. */
export interface Fieldwork {
  location?: GeoStamp;
  centrePhoto?: CaptureRecord;
  assessorSelfie?: CaptureRecord;
  finalPhotos: CaptureRecord[];
  finalVideos: CaptureRecord[];
  signedAttendance?: CaptureRecord;
  startedAt?: string;
  lockedAt?: string;
}

export type StepStatus = "Not Started" | "In Progress" | "Completed";

export interface PracticalTaskState {
  status: StepStatus;
  marks?: number | null;
  remarks?: string;
  evidence: CaptureRecord[];
}

/** Which assessment modules a batch runs. Viva follows the question bank. */
export interface BatchSections {
  theory: boolean;
  practical: boolean;
  viva: boolean;
}

export type CandidateStage = "Pending" | "In Progress" | "Completed" | "Absent";

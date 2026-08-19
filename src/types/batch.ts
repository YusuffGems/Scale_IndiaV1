import type { BaseEntity, GeoStamp } from "./common";
import type { AssessmentType, Fieldwork } from "./fieldwork";

export type BatchStatus = "Upcoming" | "Today" | "Ongoing" | "Completed" | "Postponed" | "Locked";

export const BATCH_DOCUMENT_TYPES = [
  "Centre Approval Letter",
  "Training Attendance",
  "Candidate ID Proof",
  "Assessment Attendance Sheet",
  "Centre Photos",
  "Candidate Photos",
  "Additional Documents",
] as const;
export type BatchDocumentType = (typeof BATCH_DOCUMENT_TYPES)[number];

export const BATCH_PHOTO_TYPES = [
  "Batch Group Photo",
  "Assessment Centre Entrance",
  "Classroom Photo",
  "Practical Lab Photo",
  "Assessor Selfie",
  "Candidate Group Photo",
] as const;
export type BatchPhotoType = (typeof BATCH_PHOTO_TYPES)[number];

export interface BatchDocument {
  type: BatchDocumentType;
  fileName: string;
  uploadedAt: string;
  verified: boolean;
  remarks?: string;
}

export interface BatchPhoto {
  type: BatchPhotoType;
  fileName: string;
  geo: GeoStamp;
  candidateCount: number;
  watermark: string;
}

export interface Batch extends BaseEntity {
  batchCode: string;
  /** LSSC-YYYYMMDD-XXXXX. Generated on first use if a batch predates the field workflow. */
  assessmentId?: string;
  jobRole?: string;
  awardingBody?: string;
  assessmentType?: AssessmentType;
  eligibleCandidates?: number;
  /** Location, photos, videos and signed attendance captured by the assessor. */
  fieldwork?: Fieldwork;
  batchType: string;
  qpId: string;
  questionPaperId?: string;
  centreName: string;
  centreAddress: string;
  trainingPartner: string;
  district: string;
  state: string;
  scheme: string;
  assessorId: string;
  assessmentDate: string;
  startTime: string;
  endTime: string;
  status: BatchStatus;
  candidateCount: number;
  documents: BatchDocument[];
  photos: BatchPhoto[];
  signedAttendanceFile?: string;
  lockedAt?: string;
  postponedReason?: string;
}

export interface Holiday {
  date: string;
  title: string;
}

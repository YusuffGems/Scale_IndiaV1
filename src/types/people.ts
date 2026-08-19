import type { BaseEntity, Status } from "./common";
import type { CaptureRecord, PracticalTaskState, StepStatus } from "./fieldwork";

export type Role = "SUPER_ADMIN" | "ADMIN" | "ASSESSOR";

export interface User extends BaseEntity {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  mobile: string;
  gender: "Male" | "Female" | "Other";
  role: Role;
  password: string;
  client: string;
  programme: string;
  assessorCode?: string;
  allowAllQps: boolean;
  qpIds: string[];
  permissions: string[];
  status: Status;
  lastLoginAt?: string;
}

export interface Candidate extends BaseEntity {
  batchId: string;
  candidateCode: string;
  name: string;
  password: string;
  gender: "Male" | "Female" | "Other";
  aadhaarLast4: string;
  mobile: string;
  qpCode: string;
  photoUrl?: string;
  attendance: "Present" | "Absent" | "Incomplete" | "Pending";
  theoryMarks: number | null;
  practicalMarks: number | null;
  result: "Pass" | "Fail" | "Pending";
  grade?: string;
  /** Captured in the field by the assessor. */
  fieldPhoto?: CaptureRecord;
  fieldProof?: CaptureRecord;
  theoryStatus?: StepStatus;
  practicalStatus?: StepStatus;
  /** Question ID to the response recorded by the assessor. */
  theoryAnswers?: Record<string, string[]>;
  /** Questions the assessor flagged for attention. */
  theoryFlags?: string[];
  theoryCompletedAt?: string;
  /** Practical task ID to its status and captured evidence. */
  practicalTasks?: Record<string, PracticalTaskState>;
  practicalCompletedAt?: string;
  vivaMarks?: number | null;
  vivaStatus?: StepStatus;
  absentReason?: string;
  completedAt?: string;
}

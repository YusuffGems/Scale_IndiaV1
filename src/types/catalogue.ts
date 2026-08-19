import type { BaseEntity, Status } from "./common";

export interface QualificationPack extends BaseEntity {
  name: string;
  code: string;
  type: string;
  version: string;
  revisionDate: string;
  nsqfLevel: number;
  toolsRequired: string;
  description: string;
  assessmentPlanFile?: string;
  status: Status;
}

export interface Nos extends BaseEntity {
  name: string;
  code: string;
  type: "Core" | "Generic" | "Elective" | "Optional";
  description: string;
  qpId: string;
  status: Status;
}

export type QuestionPaperStage = "Draft" | "Review" | "Approved" | "Published" | "Archived";

export interface QuestionPaper extends BaseEntity {
  name: string;
  code: string;
  qpId: string;
  questionBankId?: string;
  nosIds: string[];
  theoryQuestions: number;
  practicalQuestions: number;
  marks: number;
  passPercentage: number;
  durationMinutes: number;
  language: string;
  stage: QuestionPaperStage;
  sourceFile?: string;
}

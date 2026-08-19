import type { BaseEntity, Status } from "./common";

export type QuestionType =
  | "MCQ"
  | "MultiSelect"
  | "TrueFalse"
  | "FillBlank"
  | "Match"
  | "Sequence"
  | "Image"
  | "Audio"
  | "Video"
  | "PracticalObservation"
  | "Viva"
  | "Descriptive";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface QuestionOption {
  key: string;
  text: string;
}

export interface Question extends BaseEntity {
  bankId: string;
  code: string;
  type: QuestionType;
  section: "Theory" | "Practical";
  text: string;
  options: QuestionOption[];
  correctAnswer: string[];
  explanation?: string;
  difficulty: Difficulty;
  marks: number;
  negativeMarks: number;
  language: string;
  nosId?: string;
  attachments: { kind: "image" | "audio" | "video" | "file"; name: string; url: string }[];
}

export interface QuestionBank extends BaseEntity {
  qpId: string;
  name: string;
  version: string;
  language: string;
  totalMarks: number;
  passingMarks: number;
  theoryQuestions: number;
  practicalQuestions: number;
  durationMinutes: number;
  description: string;
  status: Status;
  changeLog: { version: string; at: string; by: string; note: string }[];
}

export interface Blueprint extends BaseEntity {
  qpId: string;
  name: string;
  totalQuestions: number;
  theoryMarks: number;
  practicalMarks: number;
  sections: { name: string; count: number; marks: number }[];
  difficultyMix: { Easy: number; Medium: number; Hard: number };
  mandatoryQuestionIds: string[];
  randomise: boolean;
}

export type GenerationMode = "Random" | "Fixed" | "SectionWise" | "DifficultyWise" | "Blueprint";

import type { Blueprint, Question, QuestionBank } from "@/types";

const now = new Date().toISOString();
const stamp = { createdAt: now, updatedAt: now, createdBy: "seed" };

export const SEED_BANKS: QuestionBank[] = [
  {
    id: "qb_1", qpId: "qp_1", name: "Leather Goods Cutter Question Bank", version: "V2", language: "English",
    totalMarks: 100, passingMarks: 50, theoryQuestions: 40, practicalQuestions: 6, durationMinutes: 120,
    description: "Active bank covering cutting layout, component cutting and workplace safety.", status: "Active",
    changeLog: [
      { version: "V1", at: "2024-06-01T09:00:00.000Z", by: "lssc@leatherssc.org", note: "Initial bank released" },
      { version: "V2", at: "2025-01-18T09:00:00.000Z", by: "lssc@leatherssc.org", note: "Safety NOS questions revised" },
    ], ...stamp,
  },
  {
    id: "qb_0", qpId: "qp_1", name: "Leather Goods Cutter Question Bank", version: "V1", language: "English",
    totalMarks: 100, passingMarks: 50, theoryQuestions: 38, practicalQuestions: 6, durationMinutes: 120,
    description: "Superseded by V2. Retained for audit.", status: "Archived", changeLog: [], ...stamp,
  },
  {
    id: "qb_2", qpId: "qp_2", name: "Leather Goods Stitcher Question Bank", version: "V1", language: "English",
    totalMarks: 100, passingMarks: 50, theoryQuestions: 35, practicalQuestions: 5, durationMinutes: 120,
    description: "Machine setup, assembly stitching and output quality.", status: "Active", changeLog: [], ...stamp,
  },
  {
    id: "qb_3", qpId: "qp_3", name: "Finisher Question Bank (Tamil)", version: "V1", language: "Tamil",
    totalMarks: 80, passingMarks: 40, theoryQuestions: 30, practicalQuestions: 4, durationMinutes: 90,
    description: "Tamil medium bank for finishing operations.", status: "Draft", changeLog: [], ...stamp,
  },
];

const q = (
  id: string, bankId: string, code: string, text: string,
  options: string[], correct: string[], section: Question["section"] = "Theory",
  type: Question["type"] = "MCQ", marks = 2,
): Question => ({
  id, bankId, code, type, section, text,
  options: options.map((text, i) => ({ key: ["A", "B", "C", "D"][i], text })),
  correctAnswer: correct, difficulty: "Medium", marks, negativeMarks: 0, language: "English",
  attachments: [], explanation: "", ...stamp,
});

export const SEED_QUESTIONS: Question[] = [
  q("qn_1", "qb_1", "Q001", "Which tool is used to mark the cutting line on leather?", ["Marking awl", "Edge creaser", "Skiving knife", "Bone folder"], ["A"]),
  q("qn_2", "qb_1", "Q002", "The tight-side of a hide is generally found along the", ["Belly", "Backbone", "Shoulder edge", "Neck wrinkle"], ["B"]),
  q("qn_3", "qb_1", "Q003", "Cutting allowance for a folded edge is normally", ["2 mm", "4 mm", "8 mm", "15 mm"], ["B"]),
  q("qn_4", "qb_1", "Q004", "Which two checks are done before cutting a hide?", ["Grain defects", "Thread count", "Substance thickness", "Needle size"], ["A", "C"], "Theory", "MultiSelect", 3),
  q("qn_5", "qb_1", "Q005", "Leather should be cut against the direction of stretch for structural panels.", ["True", "False"], ["A"], "Theory", "TrueFalse", 1),
  q("qn_6", "qb_1", "Q006", "Demonstrate nesting of a wallet pattern on a half hide and state the yield achieved.", [], [], "Practical", "PracticalObservation", 10),
  q("qn_7", "qb_1", "Q007", "Cut four gusset panels to the given specification within tolerance.", [], [], "Practical", "PracticalObservation", 10),
  q("qn_8", "qb_2", "Q001", "Stitch length for a 1.4 mm bag panel is normally set to", ["1 mm", "3 mm", "6 mm", "9 mm"], ["B"]),
  q("qn_9", "qb_2", "Q002", "A skipped stitch is most often caused by", ["Wrong needle-thread size", "Low room temperature", "Excess edge paint", "Loose table"], ["A"]),
  q("qn_10", "qb_2", "Q003", "Set up the post-bed machine and stitch a curved gusset seam.", [], [], "Practical", "PracticalObservation", 12),
];

export const SEED_BLUEPRINTS: Blueprint[] = [
  {
    id: "bp_1", qpId: "qp_1", name: "Cutter standard blueprint", totalQuestions: 46,
    theoryMarks: 60, practicalMarks: 40,
    sections: [
      { name: "Cutting layout", count: 15, marks: 20 },
      { name: "Component cutting", count: 15, marks: 20 },
      { name: "Safety and teamwork", count: 10, marks: 20 },
      { name: "Practical observation", count: 6, marks: 40 },
    ],
    difficultyMix: { Easy: 30, Medium: 50, Hard: 20 },
    mandatoryQuestionIds: ["qn_6"], randomise: true, ...stamp,
  },
];

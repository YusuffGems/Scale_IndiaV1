import type { Nos, QualificationPack, QuestionPaper } from "@/types";

const now = new Date().toISOString();
const stamp = { createdAt: now, updatedAt: now, createdBy: "seed" };

export const SEED_QPS: QualificationPack[] = [
  {
    id: "qp_1", name: "Leather Goods Cutter", code: "LSS/Q2301", type: "Qualification Pack", version: "3.0",
    revisionDate: "2024-07-15", nsqfLevel: 4, toolsRequired: "Cutting knife, cutting board, steel scale, marking awl, templates",
    description: "Cuts leather and lining components for leather goods as per pattern and specification.",
    assessmentPlanFile: "assessment_plan.pdf", status: "Active", ...stamp,
  },
  {
    id: "qp_2", name: "Leather Goods Stitcher", code: "LSS/Q2302", type: "Qualification Pack", version: "2.0",
    revisionDate: "2024-05-02", nsqfLevel: 3, toolsRequired: "Flatbed machine, post-bed machine, scissors, thread trimmer",
    description: "Stitches cut components into assembled leather goods using flatbed and post-bed machines.",
    assessmentPlanFile: "assessment_plan.pdf", status: "Active", ...stamp,
  },
  {
    id: "qp_3", name: "Leather Goods Finisher", code: "LSS/Q2305", type: "Qualification Pack", version: "1.0",
    revisionDate: "2023-11-20", nsqfLevel: 3, toolsRequired: "Edge paint applicator, buffing machine, finishing brush",
    description: "Finishes assembled leather goods including edge painting, cleaning and packing.",
    status: "Active", ...stamp,
  },
  {
    id: "qp_4", name: "Footwear Hand Stitcher", code: "LSS/Q4102", type: "Qualification Pack", version: "2.1",
    revisionDate: "2024-02-10", nsqfLevel: 4, toolsRequired: "Awl, waxed thread, lasting pincers, hammer",
    description: "Hand stitches uppers and soles for handcrafted footwear.", status: "Active", ...stamp,
  },
];

const nos = (id: string, name: string, code: string, qpId: string, type: Nos["type"]): Nos => ({
  id, name, code, type, qpId, status: "Active",
  description: `${name} - national occupational standard mapped to the parent qualification pack.`, ...stamp,
});

export const SEED_NOS: Nos[] = [
  nos("nos_1", "Prepare cutting layout and templates", "LSS/N2301", "qp_1", "Core"),
  nos("nos_2", "Cut leather components to specification", "LSS/N2302", "qp_1", "Core"),
  nos("nos_3", "Maintain health and safety at the workplace", "LSS/N9001", "qp_1", "Generic"),
  nos("nos_4", "Work effectively in a team", "LSS/N9002", "qp_1", "Generic"),
  nos("nos_5", "Set up and operate a flatbed machine", "LSS/N2311", "qp_2", "Core"),
  nos("nos_6", "Assemble and stitch leather goods", "LSS/N2312", "qp_2", "Core"),
  nos("nos_7", "Maintain quality of stitched output", "LSS/N2313", "qp_2", "Core"),
  nos("nos_8", "Apply edge finishing and cleaning", "LSS/N2351", "qp_3", "Core"),
  nos("nos_9", "Pack finished goods for dispatch", "LSS/N2352", "qp_3", "Elective"),
  nos("nos_10", "Hand stitch footwear uppers", "LSS/N4121", "qp_4", "Core"),
];

export const SEED_QUESTION_PAPERS: QuestionPaper[] = [
  {
    id: "qpr_1", name: "Leather Goods Cutter - Theory and Practical", code: "LSS/Q2301-V1", qpId: "qp_1",
    questionBankId: "qb_1", nosIds: ["nos_1", "nos_2", "nos_3"], theoryQuestions: 40, practicalQuestions: 6,
    marks: 100, passPercentage: 50, durationMinutes: 120, language: "English", stage: "Published", ...stamp,
  },
  {
    id: "qpr_2", name: "Leather Goods Stitcher - Theory and Practical", code: "LSS/Q2302-V1", qpId: "qp_2",
    questionBankId: "qb_2", nosIds: ["nos_5", "nos_6"], theoryQuestions: 35, practicalQuestions: 5,
    marks: 100, passPercentage: 50, durationMinutes: 120, language: "English", stage: "Published", ...stamp,
  },
  {
    id: "qpr_3", name: "Leather Goods Finisher - Theory", code: "LSS/Q2305-V1", qpId: "qp_3",
    nosIds: ["nos_8"], theoryQuestions: 30, practicalQuestions: 4, marks: 80, passPercentage: 50,
    durationMinutes: 90, language: "Tamil", stage: "Review", ...stamp,
  },
];

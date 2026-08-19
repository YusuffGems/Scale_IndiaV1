import type { Batch, Candidate, Holiday } from "@/types";
import { addDaysISO } from "@/lib/utils/date";

const now = new Date().toISOString();
const stamp = { createdAt: now, updatedAt: now, createdBy: "seed" };

const NAMES = [
  "Geetha M", "Poongodi R", "Dhanalakshmi S", "Kavitha P", "Ramesh K", "Suresh B", "Anitha V",
  "Bhuvana T", "Karthik S", "Manikandan L", "Revathi N", "Saravanan D", "Vasanthi G", "Nithya A", "Prakash M",
];

function makeCandidates(batchId: string, batchCode: string, qpCode: string, count: number, completed: boolean): Candidate[] {
  return Array.from({ length: count }, (_, i) => {
    const present = !completed || i % 7 !== 5;
    const theory = completed && present ? 34 + ((i * 7) % 22) : null;
    const practical = completed && present ? 22 + ((i * 5) % 18) : null;
    const total = (theory ?? 0) + (practical ?? 0);
    return {
      id: `${batchId}_c${i + 1}`,
      batchId,
      candidateCode: `${batchCode}-C${String(i + 1).padStart(3, "0")}`,
      name: NAMES[i % NAMES.length],
      password: "Cand@123",
      gender: i % 3 === 0 ? "Male" : "Female",
      aadhaarLast4: String(1000 + ((i * 137) % 8999)),
      mobile: `9${String(600000000 + i * 1234567).slice(0, 9)}`,
      qpCode,
      attendance: completed ? (present ? "Present" : "Absent") : "Pending",
      theoryMarks: theory,
      practicalMarks: practical,
      result: completed ? (present ? (total >= 50 ? "Pass" : "Fail") : "Fail") : "Pending",
      ...stamp,
    } satisfies Candidate;
  });
}

const base = {
  centreAddress: "Tambaram Sanatorium, Chennai 600047",
  trainingPartner: "GIID Tambaram",
  district: "Chengalpattu",
  state: "Tamil Nadu",
  scheme: "PMKVY 4.0",
  batchType: "Fresh Assessment",
  documents: [],
  photos: [],
};

export const SEED_BATCHES: Batch[] = [
  {
    id: "bt_1", batchCode: "LSSC-B-24001", qpId: "qp_1", questionPaperId: "qpr_1", centreName: "GIID Skill Centre",
    assessorId: "usr_3", assessmentDate: addDaysISO(0), startTime: "09:30", endTime: "16:30",
    status: "Today", candidateCount: 15, ...base, ...stamp,
  },
  {
    id: "bt_2", batchCode: "LSSC-B-24002", qpId: "qp_2", questionPaperId: "qpr_2", centreName: "Ambattur Leather Hub",
    assessorId: "usr_4", assessmentDate: addDaysISO(1), startTime: "10:00", endTime: "17:00",
    status: "Upcoming", candidateCount: 12, ...base, ...stamp,
  },
  {
    id: "bt_3", batchCode: "LSSC-B-24003", qpId: "qp_1", questionPaperId: "qpr_1", centreName: "Ranipet Cluster Centre",
    assessorId: "usr_3", assessmentDate: addDaysISO(6), startTime: "09:00", endTime: "15:00",
    status: "Upcoming", candidateCount: 14, ...base, district: "Ranipet", ...stamp,
  },
  {
    id: "bt_4", batchCode: "LSSC-B-23098", qpId: "qp_2", questionPaperId: "qpr_2", centreName: "Vaniyambadi Centre",
    assessorId: "usr_4", assessmentDate: addDaysISO(-12), startTime: "09:30", endTime: "16:00",
    status: "Completed", candidateCount: 15, ...base, district: "Tirupattur", ...stamp,
  },
  {
    id: "bt_5", batchCode: "LSSC-B-23099", qpId: "qp_3", centreName: "Erode Leather Centre",
    assessorId: "usr_4", assessmentDate: addDaysISO(-4), startTime: "10:00", endTime: "16:00",
    status: "Postponed", candidateCount: 10, ...base, district: "Erode",
    postponedReason: "Centre infrastructure verification pending", ...stamp,
  },
];

export const SEED_CANDIDATES: Candidate[] = [
  ...makeCandidates("bt_1", "LSSC-B-24001", "LSS/Q2301", 15, false),
  ...makeCandidates("bt_2", "LSSC-B-24002", "LSS/Q2302", 12, false),
  ...makeCandidates("bt_3", "LSSC-B-24003", "LSS/Q2301", 14, false),
  ...makeCandidates("bt_4", "LSSC-B-23098", "LSS/Q2302", 15, true),
  ...makeCandidates("bt_5", "LSSC-B-23099", "LSS/Q2305", 10, false),
];

export const SEED_HOLIDAYS: Holiday[] = [
  { date: addDaysISO(3), title: "Local holiday - centre closed" },
  { date: addDaysISO(14), title: "National holiday" },
];

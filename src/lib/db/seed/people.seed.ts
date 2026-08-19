import type { User } from "@/types";
import { ROLE_DEFAULTS } from "@/lib/auth/rbac";

const now = new Date().toISOString();
const stamp = { createdAt: now, updatedAt: now, createdBy: "seed" };

export const SEED_USERS: User[] = [
  {
    id: "usr_1", firstName: "Super", lastName: "Admin", username: "superadmin", email: "lssc@leatherssc.org",
    mobile: "9962021547", gender: "Other", role: "SUPER_ADMIN", password: "Scale@2026", client: "SCALE INDIA",
    programme: "Leather Sector Skill Council", allowAllQps: true, qpIds: [], permissions: ROLE_DEFAULTS.SUPER_ADMIN,
    status: "Active", ...stamp,
  },
  {
    id: "usr_2", firstName: "Programme", lastName: "Admin", username: "admin", email: "admin@leatherssc.org",
    mobile: "9840012345", gender: "Female", role: "ADMIN", password: "Admin@2026", client: "SCALE INDIA",
    programme: "Leather Sector Skill Council", allowAllQps: true, qpIds: [], permissions: ROLE_DEFAULTS.ADMIN,
    status: "Active", ...stamp,
  },
  {
    id: "usr_3", firstName: "Mogana", lastName: "Priya", username: "mogana.assessor", email: "guide.giid@gmail.com",
    mobile: "9962021547", gender: "Female", role: "ASSESSOR", password: "Assessor@2026", client: "GIID Tambaram",
    programme: "Leather Goods Craft Operations", assessorCode: "SI-ASR-0001", allowAllQps: false,
    qpIds: ["qp_1", "qp_2"], permissions: ROLE_DEFAULTS.ASSESSOR, status: "Active", ...stamp,
  },
  {
    id: "usr_4", firstName: "Elangovan", lastName: "R", username: "elangovan", email: "elangovan@leatherssc.org",
    mobile: "9840055512", gender: "Male", role: "ASSESSOR", password: "Assessor@2026", client: "LSSC Chennai",
    programme: "Leather Goods Craft Operations", assessorCode: "SI-ASR-0002", allowAllQps: true,
    qpIds: [], permissions: ROLE_DEFAULTS.ASSESSOR, status: "Active", ...stamp,
  },
  {
    id: "usr_5", firstName: "Data", lastName: "Entry", username: "dataentry", email: "dataentry@leatherssc.org",
    mobile: "9840099887", gender: "Male", role: "ADMIN", password: "Entry@2026", client: "SCALE INDIA",
    programme: "Assessment Operations", allowAllQps: true, qpIds: [],
    permissions: ["dashboard:view", "candidate:view", "candidate:create", "candidate:edit", "batch:view", "report:view"],
    status: "Active", ...stamp,
  },
];

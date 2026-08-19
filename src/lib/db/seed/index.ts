import { COLLECTIONS } from "../collections";
import { localDriver } from "../driver";
import { SEED_NOS, SEED_QPS, SEED_QUESTION_PAPERS } from "./catalogue.seed";
import { SEED_BANKS, SEED_BLUEPRINTS, SEED_QUESTIONS } from "./question.seed";
import { SEED_USERS } from "./people.seed";
import { SEED_BATCHES, SEED_CANDIDATES, SEED_HOLIDAYS } from "./batch.seed";

const SEED_FLAG = "si.seeded.v1";

const TABLES: [string, unknown[]][] = [
  [COLLECTIONS.users, SEED_USERS],
  [COLLECTIONS.qps, SEED_QPS],
  [COLLECTIONS.nos, SEED_NOS],
  [COLLECTIONS.questionPapers, SEED_QUESTION_PAPERS],
  [COLLECTIONS.questionBanks, SEED_BANKS],
  [COLLECTIONS.questions, SEED_QUESTIONS],
  [COLLECTIONS.blueprints, SEED_BLUEPRINTS],
  [COLLECTIONS.batches, SEED_BATCHES],
  [COLLECTIONS.candidates, SEED_CANDIDATES],
  [COLLECTIONS.holidays, SEED_HOLIDAYS],
  [COLLECTIONS.auditLogs, []],
  [COLLECTIONS.notifications, []],
];

/** Loads demonstration data once per browser. Safe to call on every mount. */
export function ensureSeeded(force = false): void {
  if (typeof window === "undefined") return;
  if (!force && window.localStorage.getItem(SEED_FLAG)) return;
  TABLES.forEach(([key, rows]) => localDriver.write(key, rows));
  window.localStorage.setItem(SEED_FLAG, new Date().toISOString());
}

export function resetData(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SEED_FLAG);
  ensureSeeded(true);
}

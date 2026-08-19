/** Single source of truth for storage keys. Swap the driver, keep these names. */
export const COLLECTIONS = {
  users: "si.users",
  qps: "si.qualification_packs",
  nos: "si.nos",
  questionPapers: "si.question_papers",
  questionBanks: "si.question_banks",
  questions: "si.questions",
  blueprints: "si.blueprints",
  batches: "si.batches",
  candidates: "si.candidates",
  auditLogs: "si.audit_logs",
  notifications: "si.notifications",
  settings: "si.settings",
  holidays: "si.holidays",
} as const;

export type CollectionKey = keyof typeof COLLECTIONS;

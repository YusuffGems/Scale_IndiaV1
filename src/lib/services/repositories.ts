import { Repository } from "@/lib/db/repository";
import { COLLECTIONS } from "@/lib/db/collections";
import type {
  AppNotification, AuditLog, Batch, Blueprint, Candidate, Nos,
  QualificationPack, Question, QuestionBank, QuestionPaper, User,
} from "@/types";

/** One repository per collection. Services compose these - pages never do. */
export const repo = {
  users: new Repository<User>(COLLECTIONS.users, "usr"),
  qps: new Repository<QualificationPack>(COLLECTIONS.qps, "qp"),
  nos: new Repository<Nos>(COLLECTIONS.nos, "nos"),
  questionPapers: new Repository<QuestionPaper>(COLLECTIONS.questionPapers, "qpr"),
  questionBanks: new Repository<QuestionBank>(COLLECTIONS.questionBanks, "qb"),
  questions: new Repository<Question>(COLLECTIONS.questions, "qn"),
  blueprints: new Repository<Blueprint>(COLLECTIONS.blueprints, "bp"),
  batches: new Repository<Batch>(COLLECTIONS.batches, "bt"),
  candidates: new Repository<Candidate>(COLLECTIONS.candidates, "cd"),
  auditLogs: new Repository<AuditLog>(COLLECTIONS.auditLogs, "log"),
  notifications: new Repository<AppNotification>(COLLECTIONS.notifications, "ntf"),
};

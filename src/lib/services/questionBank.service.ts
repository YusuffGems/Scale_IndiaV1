import { repo } from "./repositories";
import type { Blueprint, GenerationMode, Question, QuestionBank } from "@/types";
import { notify } from "./notification.service";

export function banksFor(qpId?: string): QuestionBank[] {
  const all = repo.questionBanks.all();
  return qpId ? all.filter((b) => b.qpId === qpId) : all;
}

export function questionsOf(bankId: string): Question[] {
  return repo.questions.where((q) => q.bankId === bankId);
}

/** Only one bank per qualification pack may be Active at a time. */
export function activateBank(bankId: string, actor = "system"): void {
  const bank = repo.questionBanks.find(bankId);
  if (!bank) return;
  repo.questionBanks
    .where((b) => b.qpId === bank.qpId && b.id !== bankId && b.status === "Active")
    .forEach((b) => repo.questionBanks.update(b.id, { status: "Archived" }, actor));
  repo.questionBanks.update(bankId, { status: "Active" }, actor);
  notify("Question Paper Updated", `${bank.name} ${bank.version} is now the active bank`, "success");
}

export function nextVersion(qpId: string): string {
  const versions = banksFor(qpId)
    .map((b) => Number(b.version.replace(/\D/g, "")))
    .filter((n) => !Number.isNaN(n));
  return `V${(versions.length ? Math.max(...versions) : 0) + 1}`;
}

export function logChange(bankId: string, note: string, by: string): void {
  const bank = repo.questionBanks.find(bankId);
  if (!bank) return;
  repo.questionBanks.update(bankId, {
    changeLog: [...bank.changeLog, { version: bank.version, at: new Date().toISOString(), by, note }],
  });
}

interface GenerateInput {
  bankId: string;
  mode: GenerationMode;
  count: number;
  blueprint?: Blueprint;
  difficulty?: Question["difficulty"];
  section?: Question["section"];
}

/** Builds a question set from a bank using the selected generation rule. */
export function generateQuestionSet({ bankId, mode, count, blueprint, difficulty, section }: GenerateInput): Question[] {
  let pool = questionsOf(bankId);

  if (mode === "DifficultyWise" && difficulty) pool = pool.filter((q) => q.difficulty === difficulty);
  if (mode === "SectionWise" && section) pool = pool.filter((q) => q.section === section);

  if (mode === "Blueprint" && blueprint) {
    const mandatory = pool.filter((q) => blueprint.mandatoryQuestionIds.includes(q.id));
    const rest = pool.filter((q) => !blueprint.mandatoryQuestionIds.includes(q.id));
    const picked = blueprint.randomise ? shuffle(rest) : rest;
    return [...mandatory, ...picked].slice(0, blueprint.totalQuestions);
  }

  if (mode === "Random") pool = shuffle(pool);
  return pool.slice(0, count);
}

function shuffle<T>(rows: T[]): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

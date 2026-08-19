"use client";

import { ChevronLeft } from "lucide-react";
import { CandidateIdentity } from "./CandidateIdentity";
import { TheoryModule } from "./TheoryModule";
import { PracticalModule } from "./PracticalModule";
import { VivaModule } from "./VivaModule";
import { Button } from "@/components/ui/Button";
import { useRefresh } from "@/hooks/useCollection";
import { useToastStore } from "@/store/toastStore";
import { repo } from "@/lib/services/repositories";
import {
  MODULE_LABELS, completePractical, completeTheory, completeViva, identityComplete,
  markAbsent, saveTask, saveTheoryAnswer, taskState,
  type AssessmentSet, type ModuleKey,
} from "@/lib/services/candidateAssessment.service";
import type { Candidate, CaptureRecord, GeoStamp } from "@/types";

export interface CaptureInput {
  kind: "candidate-photo" | "candidate-proof" | "practical-evidence";
  candidate: Candidate;
  dataUrl?: string;
  blob?: Blob;
  file: { name: string; type: string; size: number };
  geo: GeoStamp | null;
}

/** The page owns metadata, audit and storage; the module says where it lands. */
export type CaptureHandler = (input: CaptureInput, write: (record: CaptureRecord) => void) => void;

interface Props {
  module: ModuleKey;
  candidate: Candidate;
  position: number;
  total: number;
  set: AssessmentSet;
  qpCode: string;
  qpName: string;
  startAtQuestion?: number;
  watermarkLines: string[];
  onCapture: CaptureHandler;
  onBack: () => void;
}

/** One candidate inside one module, after the shared verification is in place. */
export function ModuleRunner(props: Props) {
  const { module, candidate, set, qpCode, qpName } = props;
  const refresh = useRefresh();
  const toast = useToastStore((s) => s.push);

  const absent = candidate.attendance === "Absent";
  const ready = identityComplete(candidate) && !absent;

  return (
    <div className="space-y-4">
      <button onClick={props.onBack} className="inline-flex items-center gap-1 text-xs text-brand-blue">
        <ChevronLeft size={14} /> {MODULE_LABELS[module]} · candidate list
      </button>

      <div className="rounded-2xl border border-line bg-surface p-4 dark:border-ink-700 dark:bg-ink-900/70">
        <p className="text-[11px] uppercase tracking-wide text-ink-500">
          {MODULE_LABELS[module]} · candidate {String(props.position).padStart(2, "0")} / {props.total}
        </p>
        <p className="font-display text-lg font-bold text-ink-900 dark:text-white">{candidate.name}</p>
        <p className="font-mono text-[11px] text-ink-500">{candidate.candidateCode} · {qpCode} · {qpName}</p>
      </div>

      {absent ? (
        <>
          <p className="rounded-xl bg-brand-orange/15 px-4 py-3 text-sm text-[#9a5008]">
            Marked absent{candidate.absentReason ? ` — ${candidate.absentReason}` : ""}. No assessment is recorded for this candidate.
          </p>
          <Button className="w-full" size="lg" onClick={props.onBack}>Back to candidate list</Button>
        </>
      ) : (
        <CandidateIdentity
          candidate={candidate}
          watermarkLines={props.watermarkLines}
          onPresent={() => { repo.candidates.update(candidate.id, { attendance: "Present" }); refresh(); }}
          onAbsent={(reason) => { markAbsent(candidate, reason); toast(`${candidate.candidateCode} marked absent`, "error"); refresh(); }}
          onCapture={(kind, dataUrl, file, geo, write) => props.onCapture({ kind, candidate, dataUrl, file, geo }, write)}
          onStore={(kind, record) => repo.candidates.update(candidate.id, kind === "candidate-photo" ? { fieldPhoto: record } : { fieldProof: record })}
        />
      )}

      {ready && module === "theory" ? (
        <TheoryModule
          candidate={candidate} questions={set.theory} qpCode={qpCode} qpName={qpName}
          startAt={props.startAtQuestion ?? 0}
          onAnswer={(questionId, value) => { saveTheoryAnswer(candidate, questionId, value); refresh(); }}
          onComplete={() => {
            if (completeTheory(candidate, set.theory)) { toast(`${candidate.candidateCode} theory completed`); props.onBack(); }
            refresh();
          }}
        />
      ) : null}

      {ready && module === "practical" ? (
        <PracticalModule
          candidate={candidate} tasks={set.practical}
          onSaveTask={(taskId, patch) => { saveTask(candidate, taskId, patch); refresh(); }}
          onPhotoEvidence={(taskId, dataUrl, file) =>
            props.onCapture({ kind: "practical-evidence", candidate, dataUrl, file, geo: null },
              (record) => saveTask(candidate, taskId, { evidence: [...taskState(candidate, taskId).evidence, record] }))}
          onVideoEvidence={(taskId, file) =>
            props.onCapture({ kind: "practical-evidence", candidate, blob: file, file: { name: file.name, type: file.type, size: file.size }, geo: null },
              (record) => saveTask(candidate, taskId, { evidence: [...taskState(candidate, taskId).evidence, record] }))}
          onComplete={() => {
            if (completePractical(candidate, set.practical)) { toast(`${candidate.candidateCode} practical completed`); props.onBack(); }
            refresh();
          }}
        />
      ) : null}

      {ready && module === "viva" ? (
        <VivaModule
          candidate={candidate} questions={set.viva} maxMarks={set.vivaMaxMarks}
          onComplete={(marks) => {
            const ok = completeViva(candidate, marks, set.vivaMaxMarks);
            if (ok) { toast(`${candidate.candidateCode} viva completed`); refresh(); props.onBack(); }
            return ok;
          }}
        />
      ) : null}

      {!ready && !absent ? (
        <p className="rounded-lg bg-canvas px-3 py-2 text-xs text-ink-500 dark:bg-ink-700/40">
          Mark attendance and capture the candidate photo and proof to open {MODULE_LABELS[module].toLowerCase()}.
        </p>
      ) : null}
    </div>
  );
}

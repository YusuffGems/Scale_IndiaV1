"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Download, Lock } from "lucide-react";
import { AssessorFrame } from "@/components/assessor/AssessorFrame";
import { BatchFacts } from "@/components/assessor/BatchFacts";
import { StepLocation } from "@/components/assessor/StepLocation";
import { StepPhotoProof } from "@/components/assessor/StepPhotoProof";
import { ModuleCards } from "@/components/assessor/ModuleCards";
import { ModuleCandidateList } from "@/components/assessor/ModuleCandidateList";
import { ModuleRunner, type CaptureInput } from "@/components/assessor/ModuleRunner";
import { FinalEvidence } from "@/components/assessor/FinalEvidence";
import { FinalValidation } from "@/components/assessor/FinalValidation";
import { Button } from "@/components/ui/Button";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { repo } from "@/lib/services/repositories";
import { candidatesOf, derivedStatus } from "@/lib/services/batch.service";
import {
  assessmentTypeOf, batchChecklist, buildCapture, ensureAssessmentId,
  fieldworkOf, lockFieldBatch, patchFieldwork, persistCapture,
} from "@/lib/services/fieldwork.service";
import {
  assessmentSetFor, blockingIssues, modulesComplete, modulesFor, sectionsFor,
  type BlockingIssue, type ModuleKey,
} from "@/lib/services/candidateAssessment.service";
import { recordAudit } from "@/lib/services/audit.service";
import { downloadAssessorAttendanceSheet } from "@/lib/export/assessorAttendanceSheet";
import { putBlob } from "@/lib/media/blobStore";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { pretty } from "@/lib/utils/date";
import type { Candidate, CaptureKind, CaptureRecord, GeoStamp } from "@/types";

type Stage = "verify" | "location" | "centre" | "selfie" | "ready" | "modules" | "list" | "candidate" | "evidence" | "final";

const noGeo = (): GeoStamp => ({ latitude: null, longitude: null, accuracy: null, capturedAt: new Date().toISOString(), device: navigator.userAgent });

/** Batch verification, then Theory and Practical as separate modules. */
export default function AssessorBatchPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const refresh = useRefresh();
  const [stage, setStage] = useState<Stage>("verify");
  const [module, setModule] = useState<ModuleKey>("theory");
  const [candidateId, setCandidateId] = useState<string | null>(null);

  const batch = useCollection(() => {
    const found = repo.batches.find(id);
    return found ? [{ ...found, status: derivedStatus(found) }] : [];
  }, [id]).rows[0];
  const { rows: candidates } = useCollection<Candidate>(() => candidatesOf(id), [id]);
  const qp = useMemo(() => (batch ? repo.qps.find(batch.qpId) : undefined), [batch]);

  if (!batch) return <AssessorFrame title="Batch not found" back="/assessor"><p className="text-sm text-ink-500">This batch is no longer assigned to you.</p></AssessorFrame>;
  if (batch.assessorId !== user?.id) {
    return <AssessorFrame title="Not your batch" back="/assessor"><p className="text-sm text-ink-500">You can only open batches assigned to your Assessor ID.</p></AssessorFrame>;
  }

  const assessmentId = ensureAssessmentId(batch);
  const work = fieldworkOf(batch);
  const set = assessmentSetFor(batch);
  const sections = sectionsFor(batch, set);
  const modules = modulesFor(sections);
  const issues = blockingIssues(candidates, sections, set);
  const checklist = batchChecklist(batch, candidates, sections);
  const finalReady = modulesComplete(candidates, modules);
  const candidate = candidates.find((item) => item.id === candidateId);
  const qpCode = qp?.code ?? "—";
  const qpName = batch.jobRole ?? qp?.name ?? "—";
  const watermarkLines = [`${batch.batchCode} · ${assessmentId}`, batch.centreName];

  const store = (kind: CaptureKind, dataUrl: string | undefined, file: { name: string; type: string; size: number }, geo: GeoStamp, write: (record: CaptureRecord) => void, target?: Candidate, blob?: Blob) => {
    const record = buildCapture({ kind, file, dataUrl, blob, geo, batch, assessor: user, candidate: target });
    const saved = persistCapture(record, write);
    if (blob && saved.blobKey) {
      putBlob(saved.blobKey, blob).then((ok) => {
        if (!ok) toast("The file could not be stored on this device", "error");
        refresh();
      });
    }
    recordAudit({ actor: user, action: `Captured ${kind}`, module: "assessment", entityId: batch.id, detail: `${assessmentId}${saved.candidateCode ? ` · ${saved.candidateCode}` : ""}` });
    if (!saved.stored) toast("File too large to keep on this device — details recorded", "error");
    refresh();
  };

  const captureForModule = (input: CaptureInput, write: (record: CaptureRecord) => void) =>
    store(input.kind, input.dataUrl, input.file, input.geo ?? noGeo(), write, input.candidate, input.blob);

  const sheet = () => downloadAssessorAttendanceSheet({ batch, qp, assessor: user, candidates, assessmentId });

  const goTo = (issue: BlockingIssue) => {
    setModule(issue.module === "identity" ? modules[0] ?? "theory" : issue.module);
    setCandidateId(issue.candidateId);
    setStage("candidate");
  };

  if (batch.status === "Locked") {
    return (
      <AssessorFrame title="Assessment completed" subtitle={batch.batchCode} back="/assessor">
        <div className="space-y-4">
          <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
            <CheckCircle2 size={18} /> Batch locked · {candidates.length} candidates
          </p>
          <BatchFacts batch={batch} qp={qp} assessor={user} assessmentId={assessmentId} assessmentType={assessmentTypeOf(batch)}
            total={candidates.length} eligible={batch.eligibleCandidates ?? candidates.length} />
          <p className="flex items-center gap-2 text-xs text-ink-500"><Lock size={14} /> Editing is disabled. Contact the super admin to reopen.</p>
        </div>
      </AssessorFrame>
    );
  }

  const footer =
    stage === "verify" ? <Button className="w-full" size="lg" onClick={() => setStage("location")}>Start verification</Button>
    : stage === "location" ? <Button className="w-full" size="lg" disabled={!work.location} onClick={() => setStage("centre")}>Continue to centre photo</Button>
    : stage === "centre" ? <Button className="w-full" size="lg" disabled={!work.centrePhoto} onClick={() => setStage("selfie")}>Continue to assessor selfie</Button>
    : stage === "selfie" ? <Button className="w-full" size="lg" disabled={!work.assessorSelfie} onClick={() => setStage("ready")}>Finish verification</Button>
    : stage === "ready" ? <Button className="w-full" size="lg" onClick={() => setStage("modules")}>Open batch assessment</Button>
    : stage === "evidence" ? <Button className="w-full" size="lg" onClick={() => setStage("final")}>Continue to final validation</Button>
    : null;

  return (
    <AssessorFrame
      title={batch.batchCode}
      subtitle={`${assessmentId} · ${candidates.length} candidates · ${assessmentTypeOf(batch)}`}
      back="/assessor"
      footer={footer}
    >
      {stage === "verify" ? (
        <BatchFacts batch={batch} qp={qp} assessor={user} assessmentId={assessmentId} assessmentType={assessmentTypeOf(batch)}
          total={candidates.length} eligible={batch.eligibleCandidates ?? candidates.length} />
      ) : null}

      {stage === "location" ? (
        <StepLocation location={work.location} onCaptured={(geo) => { patchFieldwork(batch.id, { location: geo, startedAt: work.startedAt ?? new Date().toISOString() }); refresh(); }} />
      ) : null}

      {stage === "centre" ? (
        <StepPhotoProof title="Centre photo" facing="environment"
          instruction="Take a live photograph of the training centre. Gallery upload is not available for this step."
          captureLabel="Capture centre photo" saveLabel="Save photo" verifiedLabel="Centre photo verified"
          watermarkLines={watermarkLines} existing={work.centrePhoto}
          onSave={(dataUrl, file, geo) => store("centre-photo", dataUrl, file, geo, (record) => patchFieldwork(batch.id, { centrePhoto: record }))} />
      ) : null}

      {stage === "selfie" ? (
        <StepPhotoProof title="Assessor photo" facing="user"
          instruction="Take a live selfie at the centre. This confirms you are on site."
          captureLabel="Capture assessor photo" saveLabel="Save selfie" verifiedLabel="Assessor photo verified"
          watermarkLines={watermarkLines} existing={work.assessorSelfie}
          onSave={(dataUrl, file, geo) => store("assessor-selfie", dataUrl, file, geo, (record) => patchFieldwork(batch.id, { assessorSelfie: record }))} />
      ) : null}

      {stage === "ready" ? (
        <div className="space-y-4">
          <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
            <CheckCircle2 size={18} /> Batch verification complete · {batch.batchCode} is ready for assessment
          </p>
          <Button className="w-full" size="lg" variant="outline" onClick={sheet}><Download size={16} /> Download attendance sheet</Button>
          <p className="text-xs text-ink-500">Get the attendance and signatures on this sheet, then upload it at final submission.</p>
        </div>
      ) : null}

      {stage === "modules" ? (
        <div className="space-y-4">
          <Button className="w-full" size="lg" variant="outline" onClick={sheet}><Download size={16} /> Download attendance sheet</Button>
          <ModuleCards
            modules={modules} candidates={candidates} finalReady={finalReady}
            onOpen={(key) => { setModule(key); setStage("list"); }}
            onFinal={() => setStage("evidence")}
          />
        </div>
      ) : null}

      {stage === "list" ? (
        <ModuleCandidateList
          module={module} candidates={candidates} qpCode={qpCode} qpName={qpName} batchCode={batch.batchCode}
          onOpen={(item) => { setCandidateId(item.id); setStage("candidate"); }}
          onBack={() => setStage("modules")}
        />
      ) : null}

      {stage === "candidate" && candidate ? (
        <ModuleRunner
          module={module} candidate={candidate}
          position={candidates.findIndex((item) => item.id === candidate.id) + 1}
          total={candidates.length}
          set={set} qpCode={qpCode} qpName={qpName}
          watermarkLines={watermarkLines}
          onCapture={captureForModule}
          onBack={() => setStage("list")}
        />
      ) : null}

      {stage === "evidence" ? (
        <FinalEvidence
          photos={work.finalPhotos} videos={work.finalVideos} signedAttendance={work.signedAttendance}
          watermarkLines={watermarkLines}
          onPhoto={(dataUrl, file, geo) => store("final-photo", dataUrl, file, geo, (record) => patchFieldwork(batch.id, { finalPhotos: [...work.finalPhotos, record] }))}
          onVideo={(file, geo) => store("final-video", undefined, { name: file.name, type: file.type, size: file.size }, geo, (record) => patchFieldwork(batch.id, { finalVideos: [...work.finalVideos, record] }), undefined, file)}
          onSignedSheet={(file, geo) => store("signed-attendance", undefined, { name: file.name, type: file.type, size: file.size }, geo, (record) => patchFieldwork(batch.id, { signedAttendance: record }), undefined, file)}
          onRemovePhoto={(photoId) => { patchFieldwork(batch.id, { finalPhotos: work.finalPhotos.filter((p) => p.id !== photoId) }); refresh(); }}
          onRemoveVideo={(videoId) => { patchFieldwork(batch.id, { finalVideos: work.finalVideos.filter((v) => v.id !== videoId) }); refresh(); }}
        />
      ) : null}

      {stage === "final" ? (
        <FinalValidation
          sections={checklist} issues={issues} batchCode={batch.batchCode}
          assessmentId={assessmentId} candidateCount={candidates.length}
          onGoTo={goTo}
          onLock={() => {
            lockFieldBatch(batch.id);
            recordAudit({ actor: user, action: "Batch locked", module: "assessment", entityId: batch.id, detail: `${batch.batchCode} · ${assessmentId} · ${pretty(batch.assessmentDate)}` });
            toast("Batch locked");
            refresh();
            router.replace("/assessor");
          }}
        />
      ) : null}
    </AssessorFrame>
  );
}

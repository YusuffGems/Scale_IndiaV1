"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { StepPhotoProof } from "./StepPhotoProof";
import type { Candidate, CaptureRecord, GeoStamp } from "@/types";

interface Props {
  candidate: Candidate;
  watermarkLines: string[];
  onPresent: () => void;
  onAbsent: (reason: string) => void;
  onCapture: (
    kind: "candidate-photo" | "candidate-proof",
    dataUrl: string,
    file: { name: string; type: string; size: number },
    geo: GeoStamp,
    write: (record: CaptureRecord) => void,
  ) => void;
  onStore: (kind: "candidate-photo" | "candidate-proof", record: CaptureRecord) => void;
}

/**
 * Attendance, candidate photo and candidate proof are one shared record. Once
 * captured in any module, every other module sees them as complete.
 */
export function CandidateIdentity({ candidate, watermarkLines, onPresent, onAbsent, onCapture, onStore }: Props) {
  const [reason, setReason] = useState("");
  const [tab, setTab] = useState<"photo" | "proof">(candidate.fieldPhoto ? "proof" : "photo");

  if (candidate.attendance !== "Present" && candidate.attendance !== "Absent") {
    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Attendance</p>
        <div className="grid grid-cols-2 gap-2">
          <Button size="lg" onClick={onPresent}>Present</Button>
          <Button size="lg" variant="danger" disabled={!reason.trim()} onClick={() => onAbsent(reason)}>Absent</Button>
        </div>
        <Input label="Reason (required to mark absent)" value={reason} onChange={(e) => setReason(e.target.value)} />
        <p className="text-xs text-ink-500">Attendance is recorded once and shared by every module.</p>
      </div>
    );
  }

  const missingPhoto = !candidate.fieldPhoto;
  const missingProof = !candidate.fieldProof;

  if (!missingPhoto && !missingProof) {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-brand-green/15 px-4 py-3 text-sm font-semibold text-[#4b7a1f]">
        <CheckCircle2 size={17} /> Attendance, candidate photo and proof already captured
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Candidate verification</p>
      <div className="grid grid-cols-2 gap-2">
        {(["photo", "proof"] as const).map((option) => (
          <Button key={option} size="lg" variant={tab === option ? "primary" : "outline"} onClick={() => setTab(option)}>
            {option === "photo" ? "Photo" : "Proof"}
            {(option === "photo" ? candidate.fieldPhoto : candidate.fieldProof) ? " ✓" : ""}
          </Button>
        ))}
      </div>

      <StepPhotoProof
        key={tab}
        title={tab === "photo" ? "Candidate photo" : "Candidate proof"}
        facing="environment"
        instruction={tab === "photo"
          ? "Take a live photograph of the candidate. Gallery upload is not available."
          : "Photograph the candidate's identity or Aadhaar proof clearly."}
        captureLabel={tab === "photo" ? "Capture candidate photo" : "Capture proof"}
        saveLabel="Save"
        verifiedLabel={tab === "photo" ? "Candidate photo captured" : "Candidate proof captured"}
        watermarkLines={[...watermarkLines, `${candidate.candidateCode} · ${candidate.name}`]}
        existing={tab === "photo" ? candidate.fieldPhoto : candidate.fieldProof}
        onSave={(dataUrl, file, geo) =>
          onCapture(tab === "photo" ? "candidate-photo" : "candidate-proof", dataUrl, file, geo, (record) => {
            onStore(tab === "photo" ? "candidate-photo" : "candidate-proof", record);
            if (tab === "photo" && !candidate.fieldProof) setTab("proof");
          })}
      />
    </div>
  );
}

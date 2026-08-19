"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { BatchAutoFill } from "./BatchAutoFill";
import { ScheduleForm } from "./ScheduleForm";
import { CandidatePreview } from "./CandidatePreview";
import { repo } from "@/lib/services/repositories";
import { candidatesOf, scheduleBatch } from "@/lib/services/batch.service";
import { downloadAssessorAttendanceSheet } from "@/lib/export/assessorAttendanceSheet";
import { recordAudit } from "@/lib/services/audit.service";
import { hasErrors, validateSchedule, type ScheduleErrors } from "@/lib/validation/schedule.validator";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { assessmentKey } from "@/lib/utils/id";
import { pretty } from "@/lib/utils/date";
import type { AssessmentType } from "@/types";

const DEFAULTS = {
  assessorId: "",
  assessmentDate: "",
  startTime: "09:30",
  endTime: "16:30",
  assessmentType: "Theory + Practical" as AssessmentType,
  jobRole: "",
  awardingBody: "Leather Sector Skill Council",
  eligibleCandidates: 0,
};

/**
 * The scheduler types only a Batch ID. The pack, centre, partner, district,
 * state, scheme and candidate count come from the imported batch record.
 */
export function ScheduleModal({ open, onClose, onScheduled }: { open: boolean; onClose: () => void; onScheduled: () => void }) {
  const toast = useToastStore((s) => s.push);
  const user = useAuthStore((s) => s.user);
  const [batchCode, setBatchCode] = useState("");
  const [form, setForm] = useState(DEFAULTS);
  const [errors, setErrors] = useState<ScheduleErrors>({});

  const batches = repo.batches.all();
  const assessors = repo.users.where((u) => u.role === "ASSESSOR" && u.status === "Active");
  const jobRoles = Array.from(new Set(repo.qps.all().map((pack) => pack.name))).sort();

  const batch = useMemo(
    () => batches.find((b) => b.batchCode.toLowerCase() === batchCode.trim().toLowerCase()),
    [batchCode, batches],
  );
  const candidates = batch ? candidatesOf(batch.id) : [];
  const qp = repo.qps.find(batch?.qpId ?? "");
  const assessmentId = batch?.assessmentId ?? (batch ? assessmentKey(new Date(form.assessmentDate || batch.assessmentDate)) : "—");

  /** Selecting a batch pre-fills the fields it already knows. */
  const pickBatch = (code: string) => {
    setBatchCode(code);
    setErrors({});
    const found = batches.find((b) => b.batchCode.toLowerCase() === code.trim().toLowerCase());
    if (!found) return;
    setForm({
      ...DEFAULTS,
      assessorId: found.assessorId || "",
      assessmentDate: found.assessmentDate || "",
      startTime: found.startTime || DEFAULTS.startTime,
      endTime: found.endTime || DEFAULTS.endTime,
      assessmentType: found.assessmentType ?? DEFAULTS.assessmentType,
      jobRole: found.jobRole ?? repo.qps.find(found.qpId)?.name ?? "",
      awardingBody: found.awardingBody ?? DEFAULTS.awardingBody,
      eligibleCandidates: found.eligibleCandidates ?? candidatesOf(found.id).length,
    });
  };

  const reset = () => {
    setBatchCode("");
    setForm(DEFAULTS);
    setErrors({});
  };

  const save = () => {
    const found = validateSchedule(form, {
      batch,
      assessor: assessors.find((a) => a.id === form.assessorId),
      candidateCount: candidates.length,
      otherBatches: batches,
    });
    setErrors(found);
    if (hasErrors(found) || !batch) return toast("Fix the highlighted fields", "error");

    const scheduled = scheduleBatch(batch.id, form);
    recordAudit({
      actor: user,
      action: "Batch scheduled",
      module: "batch",
      entityId: batch.id,
      detail: `${batch.batchCode} · ${scheduled?.assessmentId} · ${pretty(form.assessmentDate)} ${form.startTime}-${form.endTime}`,
    });
    toast(`${batch.batchCode} scheduled for ${pretty(form.assessmentDate)}`);
    onScheduled();
    reset();
    onClose();
  };

  const attendanceSheet = () => {
    if (!batch) return;
    downloadAssessorAttendanceSheet({
      batch: { ...batch, ...form },
      qp,
      assessor: assessors.find((a) => a.id === form.assessorId) ?? null,
      candidates,
      assessmentId,
    });
  };

  return (
    <Modal
      open={open}
      title="Schedule an assessment batch"
      subtitle="Enter the Batch ID. Everything else is filled from the imported records."
      onClose={() => { reset(); onClose(); }}
      width="lg"
      footer={
        <>
          {batch ? <Button variant="outline" onClick={attendanceSheet}><Download size={15} /> Attendance sheet</Button> : null}
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={save} disabled={!batch}>Schedule batch</Button>
        </>
      }
    >
      <Input
        label="Batch ID" required
        value={batchCode}
        error={errors.batchCode}
        onChange={(e) => pickBatch(e.target.value)}
        placeholder="LSSC-B-24001"
        list="schedulable-batches"
      />
      <datalist id="schedulable-batches">
        {batches.map((item) => <option key={item.id} value={item.batchCode} />)}
      </datalist>

      {batch ? (
        <>
          <BatchAutoFill batch={batch} qp={qp} candidateCount={candidates.length} assessmentId={assessmentId} />
          <ScheduleForm value={form} errors={errors} assessors={assessors} jobRoles={jobRoles} onChange={(patch) => setForm({ ...form, ...patch })} />
          <CandidatePreview candidates={candidates} />
        </>
      ) : batchCode ? (
        <p className="mt-4 rounded-lg bg-brand-yellow/15 px-3 py-2 text-xs text-[#8a6b00]">
          No batch found with that ID. Import its candidates first from Bulk Candidate Upload.
        </p>
      ) : null}
    </Modal>
  );
}

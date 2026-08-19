"use client";

import { Input, Select } from "@/components/ui/Field";
import type { ScheduleErrors, ScheduleInput } from "@/lib/validation/schedule.validator";
import type { AssessmentType, User } from "@/types";

const ASSESSMENT_TYPES: AssessmentType[] = ["Theory + Practical", "Theory Only", "Practical Only"];

interface Props {
  value: ScheduleInput & { assessmentType: AssessmentType };
  errors: ScheduleErrors;
  assessors: User[];
  /** Every job role in the catalogue, so scheduling never needs free text. */
  jobRoles: string[];
  onChange: (patch: Partial<ScheduleInput & { assessmentType: AssessmentType }>) => void;
}

/** The fields the scheduler fills in. Everything else is auto-filled from the batch. */
export function ScheduleForm({ value, errors, assessors, jobRoles, onChange }: Props) {
  const roles = value.jobRole && !jobRoles.includes(value.jobRole) ? [value.jobRole, ...jobRoles] : jobRoles;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <Select
        label="Assessor" required
        value={value.assessorId}
        placeholder="Select an assessor"
        error={errors.assessorId}
        onChange={(e) => onChange({ assessorId: e.target.value })}
        options={assessors.map((a) => ({ value: a.id, label: `${a.firstName} ${a.lastName} (${a.assessorCode})` }))}
      />
      <Select
        label="Assessment type" required
        value={value.assessmentType}
        onChange={(e) => onChange({ assessmentType: e.target.value as AssessmentType })}
        options={ASSESSMENT_TYPES.map((type) => ({ value: type, label: type }))}
        hint="Decides whether the assessor sees theory, practical or both"
      />
      <Input
        label="Assessment date" type="date" required
        value={value.assessmentDate}
        error={errors.assessmentDate}
        onChange={(e) => onChange({ assessmentDate: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Start time" type="time" value={value.startTime} onChange={(e) => onChange({ startTime: e.target.value })} />
        <Input label="End time" type="time" value={value.endTime} error={errors.endTime} onChange={(e) => onChange({ endTime: e.target.value })} />
      </div>
      <Select
        label="Job role" required
        value={value.jobRole}
        placeholder="Select a job role"
        error={errors.jobRole}
        onChange={(e) => onChange({ jobRole: e.target.value })}
        options={roles.map((role) => ({ value: role, label: role }))}
        hint="Job roles come from the qualification pack catalogue"
      />
      <Input
        label="Awarding body" required
        value={value.awardingBody}
        error={errors.awardingBody}
        onChange={(e) => onChange({ awardingBody: e.target.value })}
      />
      <Input
        label="Eligible candidates" type="number" min={1} required
        value={value.eligibleCandidates}
        error={errors.eligibleCandidates}
        onChange={(e) => onChange({ eligibleCandidates: Number(e.target.value) })}
      />
    </div>
  );
}

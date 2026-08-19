"use client";

import { StatusView } from "@/components/batches/StatusView";

export default function PostponedAssessmentsPage() {
  return (
    <StatusView
      title="Postponed Assessments"
      description="Batches on hold. Reschedule from Assessment Scheduling once the centre is ready."
      statuses={["Postponed"]}
      emptyMessage="No batches are on hold."
    />
  );
}

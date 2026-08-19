"use client";

import { StatusView } from "@/components/batches/StatusView";

export default function CompletedAssessmentsPage() {
  return (
    <StatusView
      title="Completed Assessments"
      description="Closed batches, including those locked after submission."
      statuses={["Completed", "Locked"]}
      emptyMessage="No batches have been completed yet."
    />
  );
}

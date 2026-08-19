"use client";

import { StatusView } from "@/components/batches/StatusView";

export default function UpcomingAssessmentsPage() {
  return (
    <StatusView
      title="Upcoming Assessments"
      description="Batches scheduled for a future date."
      statuses={["Upcoming"]}
      emptyMessage="Nothing scheduled ahead. Schedule a batch to see it here."
    />
  );
}

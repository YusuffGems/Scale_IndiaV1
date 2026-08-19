"use client";

import { StatusView } from "@/components/batches/StatusView";

export default function TodayAssessmentsPage() {
  return (
    <StatusView
      title="Today's Assessments"
      description="Batches running today, including any already in progress."
      statuses={["Today", "Ongoing"]}
      emptyMessage="No batches are scheduled for today."
    />
  );
}

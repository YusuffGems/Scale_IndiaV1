"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AssessorFrame } from "@/components/assessor/AssessorFrame";
import { BatchCard } from "@/components/assessor/BatchCard";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/States";
import { useCollection } from "@/hooks/useCollection";
import { batchesFor, candidatesOf } from "@/lib/services/batch.service";
import { assessmentTypeOf, assessorStats, ensureAssessmentId } from "@/lib/services/fieldwork.service";
import { repo } from "@/lib/services/repositories";
import { useAuthStore } from "@/store/authStore";
import type { Batch } from "@/types";

/** Assessor dashboard: only the batches assigned to this assessor. */
export default function AssessorDashboardPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState("today");

  const { rows } = useCollection<Batch>(() => batchesFor(user), [user?.id]);
  const stats = assessorStats(rows);

  const today = rows.filter((b) => b.status === "Today" || b.status === "Ongoing");
  const upcoming = rows.filter((b) => b.status === "Upcoming" || b.status === "Postponed");
  const inProgress = rows.filter((b) => Boolean(b.fieldwork?.location) && b.status !== "Locked");
  const completed = rows.filter((b) => b.status === "Locked" || b.status === "Completed");
  const shown = tab === "today" ? today : tab === "upcoming" ? upcoming : tab === "progress" ? inProgress : completed;

  return (
    <AssessorFrame title="My Batches" subtitle="Assigned assessments only">
      <div className="mb-4 grid grid-cols-2 gap-2">
        {[
          ["Today", stats.today], ["Upcoming", upcoming.length],
          ["In progress", inProgress.length], ["Completed", stats.completed],
          ["This month", stats.thisMonth],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-2xl border border-line bg-surface px-4 py-3 dark:border-ink-700 dark:bg-ink-900/70">
            <p className="text-[11px] uppercase tracking-wide text-ink-500">{label as string}</p>
            <p className="font-display text-2xl font-bold text-ink-900 dark:text-white">{value as number}</p>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <Tabs
          tabs={[
            { key: "today", label: "Today", count: today.length },
            { key: "upcoming", label: "Upcoming", count: upcoming.length },
            { key: "progress", label: "In progress", count: inProgress.length },
            { key: "completed", label: "Completed", count: completed.length },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No batches here" message="Batches appear once they are scheduled against your Assessor ID." />
      ) : (
        <div className="space-y-3">
          {shown.map((batch) => (
            <BatchCard
              key={batch.id}
              batch={batch}
              qp={repo.qps.find(batch.qpId)}
              assessmentId={ensureAssessmentId(batch)}
              assessmentType={assessmentTypeOf(batch)}
              candidateCount={candidatesOf(batch.id).length}
              actionLabel={batch.status === "Locked" ? "VIEW SUMMARY" : "OPEN BATCH"}
              onOpen={() => router.push(`/assessor/batch/${batch.id}`)}
            />
          ))}
        </div>
      )}
    </AssessorFrame>
  );
}

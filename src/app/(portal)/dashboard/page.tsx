"use client";

import { useMemo } from "react";
import { format, subMonths } from "date-fns";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatTiles, type Tile } from "@/components/dashboard/StatTiles";
import { CategoryBars, StatusDonut, TrendLine } from "@/components/dashboard/Charts";
import { AssessmentCalendar } from "@/components/dashboard/AssessmentCalendar";
import { useCollection } from "@/hooks/useCollection";
import { listBatches } from "@/lib/services/batch.service";
import { repo } from "@/lib/services/repositories";
import { COLLECTIONS } from "@/lib/db/collections";
import { localDriver } from "@/lib/db/driver";
import { dayBucket, monthKey } from "@/lib/utils/date";
import type { Batch, Holiday } from "@/types";

export default function DashboardPage() {
  const { rows: batches } = useCollection<Batch>(() => listBatches());
  const candidates = useCollection(() => repo.candidates.all()).rows;
  const assessors = useCollection(() => repo.users.where((u) => u.role === "ASSESSOR")).rows;
  const qps = useCollection(() => repo.qps.all()).rows;
  const papers = useCollection(() => repo.questionPapers.all()).rows;
  const holidays = useCollection<Holiday>(() => localDriver.read<Holiday>(COLLECTIONS.holidays)).rows;

  const tiles: Tile[] = useMemo(() => {
    const by = (status: string) => batches.filter((b) => b.status === status).length;
    return [
      { label: "Ongoing", value: by("Ongoing"), accent: "bg-brand-blue", href: "/assessments/today" },
      { label: "Today's assessments", value: batches.filter((b) => dayBucket(b.assessmentDate) === "today").length, accent: "bg-brand-blue", href: "/assessments/today" },
      { label: "Tomorrow's assessments", value: batches.filter((b) => dayBucket(b.assessmentDate) === "tomorrow").length, accent: "bg-brand-teal", href: "/assessments/upcoming" },
      { label: "Upcoming", value: by("Upcoming"), accent: "bg-brand-teal", href: "/assessments/upcoming" },
      { label: "Completed", value: by("Completed") + by("Locked"), accent: "bg-brand-green", href: "/assessments/completed" },
      { label: "Postponed", value: by("Postponed"), accent: "bg-brand-orange", href: "/assessments/postponed" },
      { label: "Total candidates", value: candidates.length, accent: "bg-brand-blue", href: "/attendance" },
      { label: "Total assessors", value: assessors.length, accent: "bg-brand-teal", href: "/assessors" },
      { label: "Qualification packs", value: qps.length, accent: "bg-brand-green", href: "/qualification-packs" },
      { label: "Question papers", value: papers.length, accent: "bg-brand-yellow", href: "/question-papers" },
    ];
  }, [batches, candidates, assessors, qps, papers]);

  const statusData = useMemo(() => {
    const counts = batches.reduce<Record<string, number>>((acc, batch) => {
      acc[batch.status] = (acc[batch.status] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [batches]);

  const byState = useMemo(() => groupCandidates(batches, candidates, (b) => b.state), [batches, candidates]);
  const byDistrict = useMemo(() => groupCandidates(batches, candidates, (b) => b.district), [batches, candidates]);

  const byQp = useMemo(() => {
    const counts = batches.reduce<Record<string, number>>((acc, batch) => {
      const code = qps.find((q) => q.id === batch.qpId)?.code ?? "Unmapped";
      acc[code] = (acc[code] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [batches, qps]);

  const trend = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(new Date(), 5 - i);
      const key = format(month, "MMM yy");
      const value = batches.filter((b) => monthKey(b.assessmentDate) === key).length;
      return { name: key, value };
    });
  }, [batches]);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Live picture of scheduled, running and closed assessments across every centre."
      />

      <StatTiles tiles={tiles} />

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Assessment calendar" subtitle="Select any batch to open its details" />
          <CardBody>
            <AssessmentCalendar batches={batches} holidays={holidays} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Assessment status" />
          <CardBody>
            <StatusDonut data={statusData} />
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Candidates by state" />
          <CardBody><CategoryBars data={byState} colour="#12A594" /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Candidates by district" />
          <CardBody><CategoryBars data={byDistrict} vertical colour="#7CBF45" /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Assessments by qualification pack" />
          <CardBody><CategoryBars data={byQp} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Monthly assessment trend" />
          <CardBody><TrendLine data={trend} /></CardBody>
        </Card>
      </div>
    </>
  );
}

function groupCandidates<T extends { batchId: string }>(
  batches: Batch[],
  candidates: T[],
  pick: (batch: Batch) => string,
): { name: string; value: number }[] {
  const counts = candidates.reduce<Record<string, number>>((acc, candidate) => {
    const batch = batches.find((b) => b.id === candidate.batchId);
    if (!batch) return acc;
    const key = pick(batch);
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

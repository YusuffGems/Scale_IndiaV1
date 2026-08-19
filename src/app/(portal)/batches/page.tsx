"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { BatchTable } from "@/components/batches/BatchTable";
import { ScheduleModal } from "@/components/batches/ScheduleModal";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { listBatches, lockBatch, postponeBatch, unlockBatch } from "@/lib/services/batch.service";
import { useAuthStore } from "@/store/authStore";
import { useToastStore } from "@/store/toastStore";
import { can } from "@/lib/auth/rbac";
import type { Batch } from "@/types";

export default function BatchSchedulingPage() {
  const { rows, loading } = useCollection<Batch>(() => listBatches());
  const refresh = useRefresh();
  const user = useAuthStore((s) => s.user);
  const toast = useToastStore((s) => s.push);
  const [scheduling, setScheduling] = useState(false);

  return (
    <>
      <PageHeader
        title="Assessment Scheduling"
        description="Every batch in the portal, with the assessor, date and window it runs on."
        crumbs={[{ label: "Operations" }, { label: "Assessment Scheduling" }]}
        actions={can(user, "batch", "create") ? <Button onClick={() => setScheduling(true)}><CalendarPlus size={16} /> Schedule batch</Button> : null}
      />

      <BatchTable
        batches={rows}
        loading={loading}
        title="Assessment Scheduling"
        fileName="assessment_schedule"
        rowActions={[
          { label: "Reschedule", onSelect: () => setScheduling(true), hidden: () => !can(user, "batch", "edit") },
          { label: "Postpone", onSelect: (batch) => { const reason = window.prompt("Reason for postponing"); if (reason) { postponeBatch(batch.id, reason); toast(`${batch.batchCode} postponed`); refresh(); } }, hidden: () => !can(user, "batch", "edit") },
          { label: "Lock assessment", onSelect: (batch) => { lockBatch(batch.id); toast(`${batch.batchCode} locked`); refresh(); }, hidden: (batch) => batch.status === "Locked" || !can(user, "batch", "edit") },
          { label: "Unlock (super admin)", onSelect: (batch) => { unlockBatch(batch.id); toast(`${batch.batchCode} unlocked`); refresh(); }, hidden: (batch) => batch.status !== "Locked" || user?.role !== "SUPER_ADMIN" },
        ]}
      />

      {scheduling ? <ScheduleModal open onClose={() => setScheduling(false)} onScheduled={refresh} /> : null}
    </>
  );
}

"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { BatchTable } from "./BatchTable";
import { useCollection } from "@/hooks/useCollection";
import { listBatches } from "@/lib/services/batch.service";
import type { Batch, BatchStatus } from "@/types";

interface Props {
  title: string;
  description: string;
  statuses: BatchStatus[];
  emptyMessage: string;
}

/** Today, Upcoming, Completed and Postponed are the same view, filtered. */
export function StatusView({ title, description, statuses, emptyMessage }: Props) {
  const { rows, loading } = useCollection<Batch>(() => listBatches().filter((b) => statuses.includes(b.status)), [statuses.join()]);

  return (
    <>
      <PageHeader title={title} description={description} crumbs={[{ label: "Operations" }, { label: title }]} />
      <BatchTable batches={rows} loading={loading} title={title} fileName={title.toLowerCase().replace(/\s+/g, "_")} emptyMessage={emptyMessage} />
    </>
  );
}

"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Select } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/States";
import { BatchPhotos } from "@/components/batches/BatchPhotos";
import { useCollection } from "@/hooks/useCollection";
import { batchesFor } from "@/lib/services/batch.service";
import { repo } from "@/lib/services/repositories";
import { useAuthStore } from "@/store/authStore";
import { pretty } from "@/lib/utils/date";
import { BATCH_PHOTO_TYPES, type Batch } from "@/types";

/** Six mandatory batch photographs, each stamped with GPS, time, device and batch watermark. */
export default function BatchPhotosPage() {
  const user = useAuthStore((s) => s.user);
  const { rows } = useCollection<Batch>(() => batchesFor(user), [user?.id]);
  const [batchId, setBatchId] = useState("");

  const selected = rows.find((b) => b.id === batchId) ?? rows[0];

  return (
    <>
      <PageHeader
        title="Batch Photographs"
        description="Capture the six mandatory photographs for each batch. GPS coordinates, timestamp, candidate count, device information and the batch ID watermark are attached automatically."
        crumbs={[{ label: "Operations" }, { label: "Batch Photographs" }]}
      />

      <div className="mb-5 grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader title="Select batch" subtitle={`${rows.length} batches available`} />
          <CardBody className="space-y-3">
            <Select
              label="Batch"
              value={selected?.id ?? ""}
              onChange={(e) => setBatchId(e.target.value)}
              options={rows.map((b) => ({ value: b.id, label: `${b.batchCode} · ${b.centreName}` }))}
              placeholder="Choose a batch"
            />
            {selected ? (
              <dl className="space-y-2 text-xs">
                {[
                  ["Qualification pack", repo.qps.find(selected.qpId)?.name ?? "Unmapped"],
                  ["Centre", selected.centreName],
                  ["District", `${selected.district}, ${selected.state}`],
                  ["Assessment date", pretty(selected.assessmentDate)],
                  ["Photographs", `${selected.photos.length} of ${BATCH_PHOTO_TYPES.length} captured`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-ink-500">{label}</dt>
                    <dd className="text-right font-medium text-ink-900 dark:text-white">{value}</dd>
                  </div>
                ))}
                <div className="pt-1"><Badge value={selected.status} /></div>
              </dl>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={selected ? `Photographs · ${selected.batchCode}` : "Photographs"}
            subtitle="Every capture is stored against the batch and appears in the completion report"
          />
          <CardBody>
            {selected ? <BatchPhotos batch={selected} /> : <EmptyState title="No batch selected" message="Choose a batch to begin capturing photographs." />}
          </CardBody>
        </Card>
      </div>
    </>
  );
}

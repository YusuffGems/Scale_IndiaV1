"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { EvidenceItem } from "./EvidenceItem";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { downloadCapture } from "@/lib/media/download";
import type { CaptureRecord } from "@/types";

const GROUPS: { key: string; label: string; kinds: CaptureRecord["kind"][] }[] = [
  { key: "verification", label: "Verification", kinds: ["centre-photo", "assessor-selfie"] },
  { key: "candidates", label: "Candidate photos & proofs", kinds: ["candidate-photo", "candidate-proof"] },
  { key: "practical", label: "Practical evidence", kinds: ["practical-evidence"] },
  { key: "photos", label: "Assessment photos", kinds: ["final-photo"] },
  { key: "videos", label: "Assessment videos", kinds: ["final-video"] },
  { key: "attendance", label: "Signed attendance", kinds: ["signed-attendance"] },
];

/** Everything the assessor uploaded for one batch, grouped and downloadable. */
export function EvidenceGallery({ records }: { records: CaptureRecord[] }) {
  const [tab, setTab] = useState("verification");
  const group = GROUPS.find((g) => g.key === tab) ?? GROUPS[0];
  const shown = records.filter((record) => group.kinds.includes(record.kind));

  return (
    <div className="space-y-4">
      <Tabs
        tabs={GROUPS.map((item) => ({
          key: item.key,
          label: item.label,
          count: records.filter((record) => item.kinds.includes(record.kind)).length,
        }))}
        active={tab}
        onChange={setTab}
      />

      {shown.length === 0 ? (
        <EmptyState title="Nothing uploaded yet" message="These files appear as soon as the assessor captures them in the field." />
      ) : (
        <>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => { for (const record of shown) await downloadCapture(record); }}
            disabled={shown.every((record) => !record.stored)}
          >
            <Download size={14} /> Download all in this tab
          </Button>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((record) => <EvidenceItem key={record.id} record={record} />)}
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/table/DataTable";
import { BatchDocuments } from "@/components/batches/BatchDocuments";
import { useCollection } from "@/hooks/useCollection";
import { batchesFor } from "@/lib/services/batch.service";
import { repo } from "@/lib/services/repositories";
import { can } from "@/lib/auth/rbac";
import { useAuthStore } from "@/store/authStore";
import { pretty } from "@/lib/utils/date";
import { BATCH_DOCUMENT_TYPES, type Batch } from "@/types";
import type { Column } from "@/components/table/types";

interface Row extends Batch {
  qpName: string;
  uploaded: number;
  verified: number;
  verificationStatus: string;
}

/** Batch-wise verification of the seven required document types. */
export default function DocumentVerificationPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [openId, setOpenId] = useState<string | null>(null);

  const { rows, loading } = useCollection<Row>(() =>
    batchesFor(user).map((batch) => {
      const verified = batch.documents.filter((d) => d.verified).length;
      return {
        ...batch,
        qpName: repo.qps.find(batch.qpId)?.name ?? "Unmapped",
        uploaded: batch.documents.length,
        verified,
        verificationStatus:
          verified === BATCH_DOCUMENT_TYPES.length ? "Completed"
            : batch.documents.length === 0 ? "Pending" : "Review",
      };
    }), [user?.id]);

  const active = rows.find((r) => r.id === openId);

  const columns: Column<Row>[] = [
    { key: "batch", header: "Batch ID", value: (r) => r.batchCode, cell: (r) => <span className="font-mono text-xs">{r.batchCode}</span> },
    { key: "qp", header: "Qualification Pack", value: (r) => r.qpName },
    { key: "centre", header: "Centre", value: (r) => r.centreName },
    { key: "tp", header: "Training Partner", value: (r) => r.trainingPartner, hidden: true },
    { key: "district", header: "District", value: (r) => r.district },
    { key: "date", header: "Assessment Date", value: (r) => r.assessmentDate, cell: (r) => pretty(r.assessmentDate) },
    { key: "uploaded", header: "Uploaded", value: (r) => r.uploaded, align: "right", cell: (r) => `${r.uploaded} / ${BATCH_DOCUMENT_TYPES.length}` },
    { key: "verified", header: "Verified", value: (r) => r.verified, align: "right", cell: (r) => `${r.verified} / ${BATCH_DOCUMENT_TYPES.length}` },
    { key: "vstatus", header: "Verification", value: (r) => r.verificationStatus, cell: (r) => <Badge value={r.verificationStatus} /> },
  ];

  return (
    <>
      <PageHeader
        title="Document Verification"
        description="Upload, replace, verify and remove the seven batch-wise documents. Everything is stored against the batch it belongs to."
        crumbs={[{ label: "Operations" }, { label: "Document Verification" }]}
      />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        loading={loading}
        title="Document verification"
        fileName="document_verification"
        onRowClick={(r) => setOpenId(r.id)}
        filters={[
          { key: "vstatus", label: "Verification", options: ["Pending", "Review", "Completed"], match: (r, v) => r.verificationStatus === v },
          { key: "state", label: "State", options: Array.from(new Set(rows.map((r) => r.state))), match: (r, v) => r.state === v },
        ]}
        rowActions={[
          { label: "Manage documents", onSelect: (r) => setOpenId(r.id) },
          { label: "Open batch", onSelect: (r) => router.push(`/batches/${r.id}`) },
        ]}
      />

      <Modal
        open={Boolean(active)}
        title={active ? `Documents · ${active.batchCode}` : "Documents"}
        subtitle={active ? `${active.centreName} · ${pretty(active.assessmentDate)}` : undefined}
        width="lg"
        onClose={() => setOpenId(null)}
        footer={<Button variant="outline" onClick={() => setOpenId(null)}>Close</Button>}
      >
        {active ? (
          <Card className="border-0 shadow-none">
            <CardHeader title="Required documents" subtitle="Seven document types per batch" />
            <CardBody className="px-0">
              <BatchDocuments batch={active} canVerify={can(user, "document", "approve")} />
            </CardBody>
          </Card>
        ) : null}
      </Modal>
    </>
  );
}

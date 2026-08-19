"use client";

import { CheckCircle2, FileUp, Trash2 } from "lucide-react";
import { BATCH_DOCUMENT_TYPES, type Batch, type BatchDocument, type BatchDocumentType } from "@/types";
import { Button } from "@/components/ui/Button";
import { repo } from "@/lib/services/repositories";
import { useRefresh } from "@/hooks/useCollection";
import { useToastStore } from "@/store/toastStore";
import { prettyDateTime } from "@/lib/utils/date";

/** Seven batch-wise document types, uploaded and verified in one place. */
export function BatchDocuments({ batch, canVerify }: { batch: Batch; canVerify: boolean }) {
  const refresh = useRefresh();
  const toast = useToastStore((s) => s.push);

  const update = (documents: BatchDocument[]) => {
    repo.batches.update(batch.id, { documents });
    refresh();
  };

  const upload = (type: BatchDocumentType, file: File) => {
    const next = batch.documents.filter((doc) => doc.type !== type);
    update([...next, { type, fileName: file.name, uploadedAt: new Date().toISOString(), verified: false }]);
    toast(`${type} uploaded`);
  };

  return (
    <div className="space-y-2">
      {BATCH_DOCUMENT_TYPES.map((type) => {
        const document = batch.documents.find((doc) => doc.type === type);
        return (
          <div key={type} className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3 dark:border-ink-700">
            <div className="min-w-[220px] flex-1">
              <p className="text-sm font-medium text-ink-900 dark:text-white">{type}</p>
              <p className="text-[11px] text-ink-500">
                {document ? `${document.fileName} · uploaded ${prettyDateTime(document.uploadedAt)}` : "Not uploaded yet"}
              </p>
            </div>

            {document?.verified ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-[#4b7a1f]"><CheckCircle2 size={14} /> Verified</span>
            ) : null}

            <label className="cursor-pointer">
              <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs text-ink-700 hover:border-brand-blue hover:text-brand-blue dark:text-ink-100">
                <FileUp size={14} /> {document ? "Replace" : "Upload"}
              </span>
              <input type="file" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(type, file); }} />
            </label>

            {document && canVerify && !document.verified ? (
              <Button size="sm" variant="secondary" onClick={() => { update(batch.documents.map((doc) => (doc.type === type ? { ...doc, verified: true } : doc))); toast(`${type} verified`); }}>
                Verify
              </Button>
            ) : null}

            {document ? (
              <button
                onClick={() => { update(batch.documents.filter((doc) => doc.type !== type)); toast(`${type} removed`, "error"); }}
                aria-label={`Delete ${type}`}
                className="rounded-lg p-1.5 text-ink-300 hover:bg-brand-red/10 hover:text-brand-red"
              >
                <Trash2 size={15} />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

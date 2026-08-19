"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { exportCsv, exportExcel, type ExportColumn } from "@/lib/export/tabular";
import { exportPdfTable, printTable } from "@/lib/export/pdf";
import type { Column } from "./types";

interface ExportMenuProps<T> {
  rows: T[];
  columns: Column<T>[];
  title: string;
  fileName: string;
}

export function ExportMenu<T>({ rows, columns, title, fileName }: ExportMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const exportColumns: ExportColumn<T>[] = columns
    .filter((c) => c.value)
    .map((c) => ({ header: c.header, value: (row: T) => c.value!(row) }));

  const run = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setOpen(!open)}>
        <Download size={15} /> Export
      </Button>
      {open ? (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-surface shadow-pop dark:border-ink-700 dark:bg-ink-900">
            {[
              ["Excel (.xlsx)", () => exportExcel(rows, exportColumns, fileName, title)],
              ["CSV (.csv)", () => exportCsv(rows, exportColumns, fileName)],
              ["PDF (.pdf)", () => exportPdfTable(rows, exportColumns, title, fileName)],
              ["Print", () => printTable(rows, exportColumns, title)],
            ].map(([label, fn]) => (
              <button
                key={label as string}
                onClick={() => run(fn as () => void)}
                className="block w-full px-4 py-2.5 text-left text-sm text-ink-700 hover:bg-canvas dark:text-ink-100 dark:hover:bg-ink-700/50"
              >
                {label as string}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

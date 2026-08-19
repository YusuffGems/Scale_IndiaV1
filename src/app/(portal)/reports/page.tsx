"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/table/DataTable";
import { reportDefinitions } from "@/lib/reports/definitions";
import { exportCsv, exportExcel } from "@/lib/export/tabular";
import { exportPdfTable, printTable } from "@/lib/export/pdf";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/lib/utils/cn";
import type { Column } from "@/components/table/types";

type Row = Record<string, string | number>;

/** Eleven standard reports, each exportable to Excel, CSV, PDF and print. */
export default function ReportsPage() {
  const revision = useUiStore((s) => s.revision);
  const [activeKey, setActiveKey] = useState("assessment");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reports = useMemo(() => reportDefinitions(), [revision]);
  const report = reports.find((r) => r.key === activeKey) ?? reports[0];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => report.build().map((row, index) => ({ ...row, __id: `r${index}` })), [report, revision]);

  const columns: Column<Row>[] = report.columns.map((column, index) => ({
    key: `c${index}`,
    header: column.header,
    value: (row) => column.value(row),
  }));

  const fileName = `${report.key}_report`;

  return (
    <>
      <PageHeader
        title="Reports"
        description="Operational and analytical reports across assessments, candidates, catalogue, people and geography."
        crumbs={[{ label: "Insights" }, { label: "Reports" }]}
      />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit">
          <CardHeader title="Report types" subtitle={`${reports.length} available`} />
          <CardBody className="space-y-1 p-2">
            {reports.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveKey(item.key)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  item.key === report.key
                    ? "bg-brand-blueSoft font-medium text-brand-blueDark dark:bg-ink-700 dark:text-white"
                    : "text-ink-700 hover:bg-canvas dark:text-ink-100 dark:hover:bg-ink-700/40",
                )}
              >
                <FileText size={15} className="mt-0.5 shrink-0 opacity-70" />
                {item.label}
              </button>
            ))}
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title={report.label} subtitle={report.description} />
            <CardBody className="flex flex-wrap gap-2">
              <Button onClick={() => exportExcel(rows, report.columns, fileName, report.label)}>
                <FileSpreadsheet size={15} /> Excel
              </Button>
              <Button variant="outline" onClick={() => exportCsv(rows, report.columns, fileName)}>
                <Download size={15} /> CSV
              </Button>
              <Button variant="outline" onClick={() => exportPdfTable(rows, report.columns, report.label, fileName)}>
                <FileText size={15} /> PDF
              </Button>
              <Button variant="outline" onClick={() => printTable(rows, report.columns, report.label)}>
                <Printer size={15} /> Print
              </Button>
              <span className="ml-auto self-center text-xs text-ink-500">{rows.length} rows</span>
            </CardBody>
          </Card>

          <DataTable rows={rows} columns={columns} rowId={(r) => String(r.__id)} title={report.label} fileName={fileName} />
        </div>
      </div>
    </>
  );
}

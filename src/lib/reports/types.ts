import type { ExportColumn } from "@/lib/export/tabular";

export interface ReportDefinition<T = Record<string, string | number>> {
  key: string;
  label: string;
  description: string;
  columns: ExportColumn<T>[];
  build: () => T[];
}

export type AnyReport = ReportDefinition<Record<string, string | number>>;

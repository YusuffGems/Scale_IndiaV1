import type { ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  /** Rendered cell. Falls back to `value` when omitted. */
  cell?: (row: T, index: number) => ReactNode;
  /** Plain value used for sorting, searching and every export format. */
  value?: (row: T) => string | number;
  sortable?: boolean;
  width?: string;
  align?: "left" | "right" | "center";
  hidden?: boolean;
}

export interface FilterDefinition<T> {
  key: string;
  label: string;
  options: string[];
  match: (row: T, value: string) => boolean;
}

export interface RowAction<T> {
  label: string;
  onSelect: (row: T) => void;
  destructive?: boolean;
  hidden?: (row: T) => boolean;
}

export interface BulkAction<T> {
  label: string;
  onSelect: (rows: T[]) => void;
  destructive?: boolean;
}

export type SortDirection = "asc" | "desc";

"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { Toolbar } from "./Toolbar";
import { Pagination } from "./Pagination";
import { RowMenu } from "./RowMenu";
import { useDataTable } from "./useDataTable";
import { EmptyState, TableSkeleton } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import type { BulkAction, Column, FilterDefinition, RowAction } from "./types";
import { cn } from "@/lib/utils/cn";

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowId: (row: T) => string;
  title: string;
  fileName: string;
  filters?: FilterDefinition<T>[];
  rowActions?: RowAction<T>[];
  bulkActions?: BulkAction<T>[];
  loading?: boolean;
  emptyMessage?: string;
  toolbarActions?: ReactNode;
  onRowClick?: (row: T) => void;
}

/**
 * The single table used across every module: SL No, search, filter, sort,
 * pagination, row count, column visibility, export and bulk actions.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const { rows, columns, rowId, filters = [], rowActions = [], bulkActions = [] } = props;
  const table = useDataTable({ rows, columns, filters, rowId });

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card dark:border-ink-700 dark:bg-ink-900/70">
      <Toolbar
        query={table.query}
        onQuery={(value) => {
          table.setQuery(value);
          table.setPage(1);
        }}
        filters={filters}
        filterValues={table.filterValues}
        onFilters={(values) => {
          table.setFilterValues(values);
          table.setPage(1);
        }}
        columns={columns}
        hidden={table.hidden}
        onToggleColumn={table.toggleColumn}
        exportRows={table.sortedRows}
        title={props.title}
        fileName={props.fileName}
        onReset={table.reset}
        actions={props.toolbarActions}
      />

      {bulkActions.length && table.selected.length ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-blueSoft px-5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-700/40">
          <span className="font-medium text-brand-blueDark dark:text-ink-100">{table.selected.length} selected</span>
          {bulkActions.map((action) => (
            <Button key={action.label} size="sm" variant={action.destructive ? "danger" : "secondary"} onClick={() => action.onSelect(table.selectedRows)}>
              {action.label}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={table.clearSelection}>Clear</Button>
        </div>
      ) : null}

      {props.loading ? (
        <TableSkeleton />
      ) : table.pageRows.length === 0 ? (
        <EmptyState title="Nothing to show yet" message={props.emptyMessage ?? "Adjust the search or filters, or add the first record."} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-canvas text-left dark:bg-ink-900">
              <tr className="text-[11px] uppercase tracking-wide text-ink-500 dark:text-ink-300">
                {bulkActions.length ? (
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all rows on this page"
                      className="h-4 w-4 rounded border-line text-brand-blue"
                      checked={table.pageRows.every((row) => table.selected.includes(rowId(row)))}
                      onChange={table.toggleAllOnPage}
                    />
                  </th>
                ) : null}
                <th className="w-14 px-4 py-3 font-semibold">SL No</th>
                {table.visibleColumns.map((column) => (
                  <th key={column.key} style={{ width: column.width }} className={cn("px-4 py-3 font-semibold", column.align === "right" && "text-right")}>
                    {column.sortable !== false && column.value ? (
                      <button onClick={() => table.toggleSort(column.key)} className="inline-flex items-center gap-1 hover:text-brand-blue">
                        {column.header}
                        {table.sortKey === column.key ? (
                          table.direction === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ChevronsUpDown size={12} className="opacity-40" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
                {rowActions.length ? <th className="w-12 px-4 py-3 text-right font-semibold">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {table.pageRows.map((row, index) => (
                <tr
                  key={rowId(row)}
                  onClick={() => props.onRowClick?.(row)}
                  className={cn(
                    "border-t border-line transition-colors hover:bg-canvas/70 dark:border-ink-700 dark:hover:bg-ink-700/30",
                    props.onRowClick && "cursor-pointer",
                  )}
                >
                  {bulkActions.length ? (
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label="Select row"
                        className="h-4 w-4 rounded border-line text-brand-blue"
                        checked={table.selected.includes(rowId(row))}
                        onChange={() => table.toggleRow(rowId(row))}
                      />
                    </td>
                  ) : null}
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">{table.startIndex + index + 1}</td>
                  {table.visibleColumns.map((column) => (
                    <td key={column.key} className={cn("px-4 py-3 text-ink-900 dark:text-ink-100", column.align === "right" && "text-right")}>
                      {column.cell ? column.cell(row, index) : String(column.value?.(row) ?? "")}
                    </td>
                  ))}
                  {rowActions.length ? (
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <RowMenu row={row} actions={rowActions} />
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={table.page}
        pageCount={table.pageCount}
        pageSize={table.pageSize}
        total={table.total}
        onPage={table.setPage}
        onPageSize={table.setPageSize}
      />
    </div>
  );
}

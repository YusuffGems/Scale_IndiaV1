"use client";

import { useState, type ReactNode } from "react";
import { Search, SlidersHorizontal, Columns3, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExportMenu } from "./ExportMenu";
import type { Column, FilterDefinition } from "./types";

interface ToolbarProps<T> {
  query: string;
  onQuery: (value: string) => void;
  filters: FilterDefinition<T>[];
  filterValues: Record<string, string>;
  onFilters: (values: Record<string, string>) => void;
  columns: Column<T>[];
  hidden: string[];
  onToggleColumn: (key: string) => void;
  exportRows: T[];
  title: string;
  fileName: string;
  onReset: () => void;
  actions?: ReactNode;
}

export function Toolbar<T>(props: ToolbarProps<T>) {
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const activeFilters = Object.values(props.filterValues).filter(Boolean).length;

  return (
    <div className="border-b border-line px-5 py-3 dark:border-ink-700">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
          <input
            value={props.query}
            onChange={(e) => props.onQuery(e.target.value)}
            placeholder="Search this list"
            className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
          />
        </div>

        {props.filters.length ? (
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={15} /> Filter{activeFilters ? ` (${activeFilters})` : ""}
          </Button>
        ) : null}

        <div className="relative">
          <Button variant="outline" size="sm" onClick={() => setShowColumns(!showColumns)}>
            <Columns3 size={15} /> Columns
          </Button>
          {showColumns ? (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowColumns(false)} />
              <div className="absolute right-0 z-20 mt-1 max-h-72 w-56 overflow-y-auto rounded-xl border border-line bg-surface p-2 shadow-pop dark:border-ink-700 dark:bg-ink-900">
                {props.columns.map((column) => (
                  <label key={column.key} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-canvas dark:hover:bg-ink-700/50">
                    <input
                      type="checkbox"
                      checked={!props.hidden.includes(column.key)}
                      onChange={() => props.onToggleColumn(column.key)}
                      className="h-4 w-4 rounded border-line text-brand-blue"
                    />
                    {column.header}
                  </label>
                ))}
              </div>
            </>
          ) : null}
        </div>

        <ExportMenu rows={props.exportRows} columns={props.columns} title={props.title} fileName={props.fileName} />
        <Button variant="ghost" size="sm" onClick={props.onReset} aria-label="Reset filters">
          <RotateCcw size={15} />
        </Button>
        {props.actions}
      </div>

      {showFilters && props.filters.length ? (
        <div className="mt-3 grid gap-3 rounded-xl bg-canvas p-3 sm:grid-cols-2 lg:grid-cols-4 dark:bg-ink-900/60">
          {props.filters.map((filter) => (
            <label key={filter.key} className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-500">{filter.label}</span>
              <select
                value={props.filterValues[filter.key] ?? ""}
                onChange={(e) => props.onFilters({ ...props.filterValues, [filter.key]: e.target.value })}
                className="h-9 w-full rounded-lg border border-line bg-surface px-2 text-sm dark:border-ink-700 dark:bg-ink-900"
              >
                <option value="">All</option>
                {filter.options.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}

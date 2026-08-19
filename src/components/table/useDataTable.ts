"use client";

import { useMemo, useState } from "react";
import type { Column, FilterDefinition, SortDirection } from "./types";

interface Options<T> {
  rows: T[];
  columns: Column<T>[];
  filters?: FilterDefinition<T>[];
  initialPageSize?: number;
  rowId: (row: T) => string;
}

/** Search, filter, sort, paginate, select and column visibility in one hook. */
export function useDataTable<T>({ rows, columns, filters = [], initialPageSize = 10, rowId }: Options<T>) {
  const [query, setQuery] = useState("");
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [direction, setDirection] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [hidden, setHidden] = useState<string[]>(columns.filter((c) => c.hidden).map((c) => c.key));
  const [selected, setSelected] = useState<string[]>([]);

  const visibleColumns = useMemo(() => columns.filter((c) => !hidden.includes(c.key)), [columns, hidden]);

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      columns.some((column) => String(column.value?.(row) ?? "").toLowerCase().includes(needle)),
    );
  }, [rows, columns, query]);

  const filtered = useMemo(() => {
    return Object.entries(filterValues).reduce((acc, [key, value]) => {
      if (!value) return acc;
      const definition = filters.find((f) => f.key === key);
      return definition ? acc.filter((row) => definition.match(row, value)) : acc;
    }, searched);
  }, [searched, filterValues, filters]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const column = columns.find((c) => c.key === sortKey);
    if (!column?.value) return filtered;
    return [...filtered].sort((a, b) => {
      const left = column.value!(a);
      const right = column.value!(b);
      const result = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true });
      return direction === "asc" ? result : -result;
    });
  }, [filtered, sortKey, direction, columns]);

  const total = sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) setDirection(direction === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setDirection("asc");
    }
  };

  const toggleColumn = (key: string) =>
    setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const toggleRow = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const toggleAllOnPage = () => {
    const ids = pageRows.map(rowId);
    const allSelected = ids.every((id) => selected.includes(id));
    setSelected(allSelected ? selected.filter((id) => !ids.includes(id)) : Array.from(new Set([...selected, ...ids])));
  };

  const selectedRows = rows.filter((row) => selected.includes(rowId(row)));

  const reset = () => {
    setQuery("");
    setFilterValues({});
    setPage(1);
  };

  return {
    query, setQuery,
    filterValues, setFilterValues,
    sortKey, direction, toggleSort,
    page: safePage, setPage, pageSize, setPageSize, pageCount, total,
    pageRows, sortedRows: sorted,
    visibleColumns, hidden, toggleColumn,
    selected, selectedRows, toggleRow, toggleAllOnPage, clearSelection: () => setSelected([]),
    reset,
    startIndex: (safePage - 1) * pageSize,
  };
}

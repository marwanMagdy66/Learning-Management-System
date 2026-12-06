import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filtersSlot?: React.ReactNode;
  sortSlot?: React.ReactNode;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  error,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  filtersSlot,
  sortSlot,
  page,
  totalPages,
  totalItems,
  onPageChange,
}: DataTableProps<T>) {
  return (
    <div className="rounded-3xl border border-line bg-white shadow-soft">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <label className="relative flex-1 sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-line bg-slate-50/70 py-2.5 pl-10 pr-4 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:bg-white focus:ring-2 focus:ring-violet-600/10"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          {filtersSlot}
          {sortSlot}
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm font-semibold">Loading records…</span>
        </div>
      ) : error ? (
        <div className="p-8 text-center">
          <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle size={20} />
          </div>
          <p className="mt-3 text-sm font-extrabold text-brand-950">Failed to load data</p>
          <p className="mt-1 text-xs text-rose-600">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="btn-secondary mt-4 inline-flex items-center gap-2 text-xs"
          >
            <RotateCcw size={13} />
            Retry
          </button>
        </div>
      ) : rows.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-extrabold text-brand-950">{emptyTitle}</p>
          <p className="mt-1 text-xs text-muted">{emptyDescription}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                {columns.map((col) => (
                  <th key={col.key} className={`px-5 py-3.5 ${col.className ?? ""}`}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {rows.map((row) => (
                <tr key={rowKey(row)} className="transition hover:bg-slate-50/60">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-5 py-4 ${col.className ?? ""}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Pagination */}
      {!isLoading && !error && totalItems > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-xs text-slate-500">
          <span>
            Showing page <strong className="text-brand-950">{page}</strong> of{" "}
            <strong className="text-brand-950">{totalPages}</strong> ({totalItems} total)
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page === 1}
                className="grid size-8 place-items-center rounded-lg border border-line bg-white text-brand-900 hover:border-violet-300 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="grid size-8 place-items-center rounded-lg border border-line bg-white text-brand-900 hover:border-violet-300 disabled:opacity-40"
                aria-label="Next page"
              >
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

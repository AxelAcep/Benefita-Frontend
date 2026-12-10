"use client";

import { PageSizeSelect } from "./page-size-select";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import TableLoading from "@/components/base/table-loading";

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
  /**
   * Lebar tetap kolom (px atau CSS, mis. "clamp(180px, 22vw, 340px)").
   * "auto" untuk kolom nomor urut: lebar mengikuti jumlah digit total data
   * (nomor ribuan tetap muat tanpa melebarkan kolom lain sembarangan).
   * Kalau diisi, kolom nempel di kiri saat tabel di-scroll ke samping.
   * Hanya kolom berurutan dari kiri yang dihitung; berhenti di kolom pertama
   * tanpa `sticky`.
   */
  sticky?: number | "auto" | (string & {});
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface DataTableProps<T = any> {
  columns: ColumnDef<T>[];
  data: T[];
  totalData?: number;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filterSlot?: React.ReactNode;
  actionSlot?: React.ReactNode;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  /**
   * Tinggi card dibatasi sampai bawah layar; tabel scroll di dalam card
   * (header kolom nempel), halaman sendiri tidak ikut scroll.
   */
  fitScreen?: boolean;
}

function SortIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 15l5 5 5-5" />
      <path d="M7 9l5-5 5 5" />
    </svg>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function DataTable<T = any>({
  columns,
  data,
  totalData = 0,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  searchPlaceholder = "Cari Informasi...",
  searchValue = "",
  onSearchChange,
  filterSlot,
  actionSlot,
  pageSize = 10,
  onPageSizeChange,
  isLoading = false,
  emptyMessage = "Tidak ada data tersedia.",
  fitScreen = false,
}: DataTableProps<T>) {
  // Ukur jarak card dari atas dokumen (header app, judul, filter halaman)
  // supaya sisa tinggi layar pas; 24px = padding bawah <main> di AppLayout.
  const cardRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<string>();
  useEffect(() => {
    if (!fitScreen) return;
    const ukur = () => {
      const el = cardRef.current;
      if (!el) return;
      const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
      setMaxHeight(`max(360px, calc(100dvh - ${top}px - 24px))`);
    };
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
    // Konten di atas card (pesan error, filter) bisa berubah setelah data dimuat.
  }, [fitScreen, isLoading, data]);

  // Offset `left` tiap kolom sticky = jumlah lebar kolom sticky sebelumnya.
  const stickyStyle: (React.CSSProperties | undefined)[] = [];
  let stickyLeft = "0px";
  for (const col of columns) {
    if (col.sticky === undefined) break;
    // "auto": padding px-4 (32px) + ±8px per digit nomor urut terbesar.
    const digit = String(Math.max(totalData, (currentPage - 1) * pageSize + data.length, 1)).length;
    const w =
      col.sticky === "auto" ? `${Math.max(48, 32 + digit * 8)}px`
      : typeof col.sticky === "number" ? `${col.sticky}px`
      : col.sticky;
    stickyStyle.push({ left: stickyLeft, width: w, minWidth: w, maxWidth: w });
    stickyLeft = `calc(${stickyLeft} + ${w})`;
  }
  const stickyCls = (i: number, bg: string) =>
    stickyStyle[i] &&
    cn(
      "sticky z-[5] whitespace-normal wrap-anywhere",
      bg,
      i === stickyStyle.length - 1 &&
        "border-r border-zinc-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]",
    );

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const startItem = totalData === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalData);

  const pages: (number | "...")[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, "...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
    }
  }

  return (
    <>
      <style>{`
        @media (max-width: 639px) {
          .dt-scale-outer {
            overflow: hidden;
            min-height: 100vh;
          }
          .dt-scale-inner {
            transform: scale(0.82);
            transform-origin: top left;
            width: calc(100% / 0.82);
          }
        }
      `}</style>

      <div className="dt-scale-outer">
        <div
          ref={cardRef}
          style={fitScreen ? { maxHeight } : undefined}
          className={cn(
            "dt-scale-inner bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden",
            fitScreen && "flex flex-col"
          )}
        >

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b border-zinc-100 gap-3">
            {filterSlot && (
              <div className="flex flex-wrap items-center gap-2">
                {filterSlot}
              </div>
            )}
            <div className={cn(
              "flex items-center gap-2",
              filterSlot ? "w-full sm:w-auto" : "w-full"
            )}>
              {onSearchChange && (
                <div className="relative flex-1 sm:flex-none">
                  <svg
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-300"
                    width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full sm:w-48 pl-7 pr-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all"
                  />
                </div>
              )}
              {actionSlot && (
                <div className="shrink-0 ml-auto sm:ml-0">
                  {actionSlot}
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className={fitScreen ? "min-h-0 flex-1 overflow-auto" : "overflow-x-auto"}>
            <table className="w-full min-w-[640px]">
              <thead className={fitScreen ? "sticky top-0 z-10 bg-white" : undefined}>
                <tr className="border-b border-zinc-100">
                  {columns.map((col, ci) => (
                    <th
                      key={col.key}
                      style={stickyStyle[ci]}
                      onClick={() => col.sortable && handleSort(col.key)}
                      className={cn(
                        "px-4 py-3 text-[11px] font-semibold text-zinc-400 whitespace-nowrap text-left",
                        col.sortable && "cursor-pointer select-none hover:text-zinc-600",
                        col.headerClassName,
                        stickyCls(ci, "bg-white")
                      )}
                    >
                      <span className="flex items-center gap-1">
                        {col.label}
                        {col.sortable && (
                          <span className={sortKey === col.key ? "text-emerald-500" : ""}>
                            {sortKey === col.key
                              ? sortDir === "asc" ? "↑" : "↓"
                              : <SortIcon />}
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody aria-busy={isLoading}>
                {isLoading ? (
                  <TableLoading columns={columns.length} />
                ) : data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-12 text-center text-xs text-zinc-400"
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                ) : (
                  data.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="group border-b border-zinc-50 hover:bg-zinc-50 transition-colors"
                    >
                      {columns.map((col, ci) => (
                        <td
                          key={col.key}
                          style={stickyStyle[ci]}
                          className={cn(
                            "px-4 py-3 text-xs text-zinc-600 whitespace-nowrap",
                            col.className,
                            stickyCls(ci, "bg-white group-hover:bg-zinc-50")
                          )}
                        >
                          {col.render
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            ? col.render((row as any)[col.key], row, rowIndex)
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            : ((row as any)[col.key] as React.ReactNode) ?? (
                                <span className="text-zinc-300">-</span>
                              )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 px-5 py-3 border-t border-zinc-100">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {onPageSizeChange && (
                <PageSizeSelect value={pageSize} disabled={isLoading || !onPageChange} onChange={size => {
                  onPageChange?.(1);
                  onPageSizeChange(size);
                }} />
              )}
              <p className="text-[11px] text-zinc-400">
                Menampilkan{" "}
                <span className="font-semibold text-zinc-600">{startItem}–{endItem}</span>{" "}
                dari{" "}
                <span className="font-semibold text-zinc-600">{totalData}</span> data
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={isLoading || currentPage === 1}
                className="px-3 py-1.5 text-[11px] border border-zinc-200 rounded-lg text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
              >
                ‹ Sebelumnya
              </button>
              {pages.map((p, i) =>
                p === "..." ? (
                  <span key={`e-${i}`} className="px-1 text-[11px] text-zinc-400">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => onPageChange?.(p as number)}
                    disabled={isLoading}
                    className={cn(
                      "w-7 h-7 rounded-lg text-[11px] font-semibold transition-colors",
                      p === currentPage
                        ? "bg-emerald-500 text-white"
                        : "border border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                    )}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={isLoading || currentPage === totalPages}
                className="px-3 py-1.5 text-[11px] border border-zinc-200 rounded-lg text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Selanjutnya ›
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default DataTable;

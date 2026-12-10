"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import React from "react";
import { TableProperties } from "lucide-react";
import AppLayout from "@/components/app-layout";
import Anchor from "@/components/base/anchor";
import TablePagination from "@/components/base/table-pagination";
import { usePerusahaanVendorManage } from "./manage";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTanggal(iso: string | null) {
  if (!iso) return <span className="text-zinc-300">–</span>;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Dash({ children }: { children: React.ReactNode }) {
  if (!children) return <span className="text-zinc-300">-</span>;
  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

// No sampai Acc nempel di kiri; sisanya scroll ke samping. Lebar Perusahaan
// ikut layar (22vw) tapi dibatasi 180–340px; pakai vw (bukan %) karena offset
// `left` kolom sesudahnya dihitung dari nilai yang sama.
const W_PERUSAHAAN = "clamp(180px, 22vw, 340px)";
const fix = (w: number | string) => ({ width: w, minWidth: w, maxWidth: w });
// Lebar kolom sebelum Perusahaan (W_KIRI) dan sesudahnya (W_KANAN).
const W_KIRI = [72, 100];
const W_KANAN: number[] = [160];
const sumKiri = W_KIRI.reduce((a, b) => a + b, 0);
const STICKY = [
  ...W_KIRI.map((w, i) => ({ left: W_KIRI.slice(0, i).reduce((a, b) => a + b, 0), ...fix(w) })),
  { left: sumKiri, ...fix(W_PERUSAHAAN) },
  ...W_KANAN.map((w, i) => ({
    left: `calc(${sumKiri + W_KANAN.slice(0, i).reduce((a, b) => a + b, 0)}px + ${W_PERUSAHAAN})`,
    ...fix(w),
  })),
];
const stickyTdCls = "sticky z-[5] bg-white group-hover:bg-zinc-50";
const stickyBatasCls =
  "border-r border-zinc-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]";

export default function PerusahaanVendorContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const {
    data,
    pagination,
    loading,
    error,
    search,
    page,
    setPage,
    handleSearch,
  } = usePerusahaanVendorManage(pageSize);

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Vendor", href: "/vendor" },
        { label: "Daftar Perusahaan Vendor" },
      ]}
    >
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col max-h-[calc(100dvh-8rem)]">
        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-zinc-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 mr-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
                <TableProperties className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">
                Daftar Perusahaan Vendor
              </span>
            </div>

            {/* Search */}
            <div className="relative ml-auto">
              <svg
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-300"
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Cari informasi..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full sm:w-52 pl-7 pr-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[900px]">
            <thead className="sticky top-0 z-10 bg-zinc-50">
              <tr className="border-b border-zinc-100 bg-zinc-50/60">
                <th style={STICKY[0]} className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  No
                </th>
                <th style={STICKY[1]} className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  No Induk
                </th>
                <th style={STICKY[2]} className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  Perusahaan/Instansi
                </th>
                <th style={STICKY[3]} className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left ${stickyBatasCls}`}>
                  ACC
                </th>
                <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left w-36">
                  Status Vendor
                </th>
                <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left w-40">
                  Expired
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-xs text-zinc-400"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : error || data.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-xs text-zinc-400"
                  >
                    {error ?? "Tidak ada data tersedia."}
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr
                    key={row.noInduk}
                    className="group border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors align-top"
                  >
                    <td style={STICKY[0]} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-400 wrap-anywhere`}>
                      {(page - 1) * pagination.pageSize + i + 1}
                    </td>

                    <td style={STICKY[1]} className={`${stickyTdCls} px-4 py-3 text-xs wrap-anywhere`}>
                      <Anchor
                        name={row.noInduk}
                        route={`/database/perusahaan/${row.noInduk}`}
                      />
                    </td>

                    <td style={STICKY[2]} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-700 leading-relaxed wrap-anywhere`}>
                      <Dash>{row.namaPerusahaan}</Dash>
                    </td>

                    {/* ACC Badge */}
                    <td style={STICKY[3]} className={`${stickyTdCls} px-4 py-3 ${stickyBatasCls}`}>
                      {row.acc.length === 0 ? (
                        <span className="text-zinc-300 select-none">–</span>
                      ) : (
                        <div className="flex gap-1 flex-wrap">
                          {row.acc.map((a, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 text-[10px] rounded-md bg-zinc-100 text-zinc-500"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs text-zinc-600 whitespace-nowrap">
                      <Dash>{row.status}</Dash>
                    </td>

                    <td className="px-4 py-3 text-xs text-zinc-600">
                      {formatTanggal(row.expired)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!error && (
          <TablePagination onLimitChange={setPageSize}
            page={page}
            limit={pagination.pageSize}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </AppLayout>
  );
}

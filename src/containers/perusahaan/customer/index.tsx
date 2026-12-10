"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import React from "react";
import { LayoutGrid } from "lucide-react";
import AppLayout from "@/components/app-layout";
import Anchor from "@/components/base/anchor";
import TablePagination from "@/components/base/table-pagination";
import TableLoading from "@/components/base/table-loading";
import { usePerusahaanCustomerManage } from "./manage";
import type { PelatihanRange } from "@/lib/types/perusahaan-customer";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatRentang(range: PelatihanRange): { tgl: string; thn: number | null } {
  if (!range.tglMulai) return { tgl: "-", thn: null };
  const start = new Date(range.tglMulai);
  const end = range.tglSelesai ? new Date(range.tglSelesai) : start;
  const monthYear = end.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const sameDay =
    start.getDate() === end.getDate() &&
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  const tgl = sameDay
    ? `${start.getDate()} ${monthYear}`
    : `${start.getDate()} - ${end.getDate()} ${monthYear}`;
  return { tgl, thn: end.getFullYear() };
}

function Dash({ children }: { children: React.ReactNode }) {
  if (!children) return <span className="text-zinc-300">-</span>;
  return <>{children}</>;
}

function AksesBadge({
  val,
  bg,
  text,
  style,
  className = "",
}: {
  val: string | null;
  bg: string;
  text: string;
  style?: React.CSSProperties;
  className?: string;
}) {
  if (!val) {
    return (
      <td style={style} className={`px-3 py-4 text-center text-zinc-300 select-none bg-white group-hover:bg-zinc-50 ${className}`}>–</td>
    );
  }
  return (
    <td style={style} className={`px-3 py-4 text-center ${bg} ${className}`}>
      <span className={`text-[11px] font-bold tracking-wide ${text}`}>
        {val}
      </span>
    </td>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

// No sampai EPM nempel di kiri; sisanya scroll ke samping. Lebar Perusahaan
// ikut layar (22vw) tapi dibatasi 180–340px; pakai vw (bukan %) karena offset
// `left` kolom sesudahnya dihitung dari nilai yang sama.
const W_PERUSAHAAN = "clamp(180px, 22vw, 340px)";
const fix = (w: number | string) => ({ width: w, minWidth: w, maxWidth: w });
// [No, No Induk] lalu Perusahaan, lalu [ENV, CSR, TSM, EPM]
const W_KIRI = [72, 100];
const W_KANAN = [56, 56, 56, 56];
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

export default function PerusahaanCustomerContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const {
    data,
    pagination,
    loading,
    error,
    tahunOptions,
    optionsError,
    search,
    page,
    tahun,
    appliedTahun,
    setPage,
    setTahun,
    handleSearch,
    handleTerapkan,
  } = usePerusahaanCustomerManage(pageSize);

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Perusahaan" },
        { label: "Daftar Perusahaan Customer" },
      ]}
    >
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col max-h-[calc(100dvh-8rem)]">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
              <LayoutGrid className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <span className="font-bold text-zinc-800 text-sm">
              Daftar Perusahaan Customer
            </span>
          </div>

          <div className="relative">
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

        {/* Filter bar */}
        <div className="px-5 py-3 border-b border-zinc-100 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-zinc-500 font-medium mr-1">
            Peserta Terakhir
          </span>
          <select
            value={tahun}
            onChange={(e) =>
              setTahun(e.target.value ? Number(e.target.value) : "")
            }
            className="text-xs border border-zinc-200 rounded-lg px-2.5 py-1.5 text-zinc-700 outline-none focus:border-emerald-300 transition-all bg-white"
          >
            <option value="">Semua Tahun</option>
            {tahunOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            onClick={handleTerapkan}
            className="px-3 py-1.5 text-[11px] bg-emerald-500 text-white rounded-lg font-semibold hover:bg-emerald-600 transition-colors"
          >
            Terapkan
          </button>
          <span className="text-[11px] text-emerald-600 font-medium ml-1">
            Menampilkan data dari &quot;
            {appliedTahun ? `Peserta Terakhir ${appliedTahun}` : "Semua Peserta"}
            &quot;
          </span>
        </div>

        {optionsError && (
          <p role="alert" className="px-5 py-2 text-xs text-red-600">
            {optionsError}
          </p>
        )}

        {/* Table */}
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[1100px]">
            <thead className="sticky top-0 z-10 bg-zinc-50">
              <tr className="border-b border-zinc-100 bg-zinc-50/60">
                <th style={STICKY[0]}
                  className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}
                  rowSpan={2}
                >
                  No
                </th>
                <th style={STICKY[1]}
                  className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}
                  rowSpan={2}
                >
                  No Induk
                </th>
                <th style={STICKY[2]}
                  className={`sticky z-[5] bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}
                  rowSpan={2}
                >
                  Perusahaan/Instansi
                </th>
                <th style={STICKY[3]}
                  className={`sticky z-[5] px-3 py-2 text-[10px] font-bold text-center bg-blue-100 text-blue-800`}
                  rowSpan={2}
                >
                  ENV
                </th>
                <th style={STICKY[4]}
                  className={`sticky z-[5] px-3 py-2 text-[10px] font-bold text-center bg-green-100 text-green-800`}
                  rowSpan={2}
                >
                  CSR
                </th>
                <th style={STICKY[5]}
                  className={`sticky z-[5] px-3 py-2 text-[10px] font-bold text-center bg-purple-100 text-purple-800`}
                  rowSpan={2}
                >
                  TSM
                </th>
                <th style={STICKY[6]}
                  className={`sticky z-[5] px-3 py-2 text-[10px] font-bold text-center bg-yellow-100 text-yellow-800 ${stickyBatasCls}`}
                  rowSpan={2}
                >
                  EPM
                </th>
                <th
                  className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-56"
                  rowSpan={2}
                >
                  PROPER
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center border-b border-zinc-100"
                >
                  Pel. Pertama
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center border-b border-zinc-100"
                >
                  Pel. Terakhir
                </th>
              </tr>
              <tr className="border-b border-zinc-100 bg-zinc-50/60">
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center w-36">
                  Tgl
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center w-16">
                  Thn
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center w-36">
                  Tgl
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center w-16">
                  Thn
                </th>
              </tr>
            </thead>

            <tbody aria-busy={loading}>
              {loading ? (
                <TableLoading columns={12} />
              ) : error || data.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-16 text-center text-xs text-zinc-400"
                  >
                    {error ?? "Belum Ada Data"}
                  </td>
                </tr>
              ) : (
                data.map((row, i) => {
                  const pertama = formatRentang(row.pelatihanPertama);
                  const terakhir = formatRentang(row.pelatihanTerakhir);
                  return (
                    <tr
                      key={row.noInduk}
                      className="group border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors"
                    >
                      <td style={STICKY[0]} className={`${stickyTdCls} px-4 py-4 text-xs text-zinc-400`}>
                        {(page - 1) * pagination.pageSize + i + 1}
                      </td>
                      <td style={STICKY[1]} className={`${stickyTdCls} px-4 py-4 text-xs wrap-anywhere`}>
                        <Anchor
                          name={row.noInduk}
                          route={`/database/perusahaan/${row.noInduk}`}
                        />
                      </td>
                      <td style={STICKY[2]} className={`${stickyTdCls} px-4 py-4 text-xs text-zinc-700 leading-relaxed wrap-anywhere`}>
                        <Dash>{row.namaPerusahaan}</Dash>
                      </td>
                      <AksesBadge
                        style={STICKY[3]} className="sticky z-[5]"
                        val={row.env}
                        bg="bg-blue-100"
                        text="text-blue-700"
                      />
                      <AksesBadge
                        style={STICKY[4]} className="sticky z-[5]"
                        val={row.csr}
                        bg="bg-green-100"
                        text="text-green-700"
                      />
                      <AksesBadge
                        style={STICKY[5]} className="sticky z-[5]"
                        val={row.tsm}
                        bg="bg-purple-100"
                        text="text-purple-700"
                      />
                      <AksesBadge
                        style={STICKY[6]} className={`sticky z-[5] ${stickyBatasCls}`}
                        val={row.epm}
                        bg="bg-yellow-100"
                        text="text-yellow-700"
                      />
                      <td className="px-3 py-4 text-xs text-zinc-600 leading-relaxed max-w-[220px] break-words">
                        <Dash>{row.proper}</Dash>
                      </td>
                      <td className="px-3 py-4 text-xs text-zinc-600 whitespace-nowrap">
                        {pertama.tgl}
                      </td>
                      <td className="px-3 py-4 text-xs text-zinc-600 text-center">
                        <Dash>{pertama.thn}</Dash>
                      </td>
                      <td className="px-3 py-4 text-xs text-zinc-600 whitespace-nowrap">
                        {terakhir.tgl}
                      </td>
                      <td className="px-3 py-4 text-xs text-zinc-600 text-center">
                        <Dash>{terakhir.thn}</Dash>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!error && !loading && (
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

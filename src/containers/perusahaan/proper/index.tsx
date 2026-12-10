"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import React from "react";
import { Building2, ArrowUp, ArrowDown } from "lucide-react";
import AppLayout from "@/components/app-layout";
import Anchor from "@/components/base/anchor";
import TablePagination from "@/components/base/table-pagination";
import TableLoading from "@/components/base/table-loading";
import type { PeringkatProper } from "@/lib/types/perusahaan-proper";
import { usePerusahaanProperManage } from "./manage";
import { AksesBadge, AKSES_COLOR } from "@/components/base/akses-badge";
import { MilikSayaToggle } from "@/components/base/milik-saya-toggle";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// No sampai Acc nempel di kiri; sisanya scroll ke samping. Lebar Perusahaan
// ikut layar (22vw) tapi dibatasi 180–340px; pakai vw (bukan %) karena offset
// `left` kolom sesudahnya dihitung dari nilai yang sama.
const W_PERUSAHAAN = "clamp(180px, 22vw, 340px)";
const fix = (w: number | string) => ({ width: w, minWidth: w, maxWidth: w });
// [No, No Induk] lalu Perusahaan, lalu [ENV, CSR, TSM, EPM, Acc]
const W_KIRI = [72, 100];
const W_KANAN = [56, 56, 56, 56, 112];
const sumKiri = W_KIRI.reduce((a, b) => a + b, 0);
const STICKY = [
  ...W_KIRI.map((w, i) => ({ left: W_KIRI.slice(0, i).reduce((a, b) => a + b, 0), ...fix(w) })),
  { left: sumKiri, ...fix(W_PERUSAHAAN) },
  ...W_KANAN.map((w, i) => ({
    left: `calc(${sumKiri + W_KANAN.slice(0, i).reduce((a, b) => a + b, 0)}px + ${W_PERUSAHAAN})`,
    ...fix(w),
  })),
];
const stickyThCls = "sticky z-[5]";
const stickyTdCls = "sticky z-[5] bg-white group-hover:bg-zinc-50";
const stickyBatasCls =
  "border-r border-zinc-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]";

const PERINGKAT_OPTIONS: { value: PeringkatProper; label: string }[] = [
  { value: "EMAS", label: "Emas" },
  { value: "HIJAU", label: "Hijau" },
  { value: "BIRU", label: "Biru" },
  { value: "MERAH", label: "Merah" },
  { value: "HITAM", label: "Hitam" },
  { value: "DITUNDA", label: "Ditunda" },
  { value: "MASALAH", label: "Masalah" },
  { value: "TUTUP", label: "Tutup" },
  { value: "DITANGGUHKAN", label: "Ditangguhkan" },
  { value: "MERAH_MUDA", label: "Merah Muda" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTanggal(iso: string | null) {
  if (!iso) return <span className="text-zinc-300">-</span>;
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

export default function PerusahaanProperContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const {
    data,
    pagination,
    loading,
    error,
    search,
    page,
    sort,
    peringkat,
    liniBisnisId,
    liniBisnisOptions,
    liniBisnisError,
    setPage,
    setPeringkat,
    setLiniBisnisId,
    handleSearch,
    toggleSort,
    handleTerapkan,
    milikSaya,
    setMilikSaya,
  } = usePerusahaanProperManage(pageSize);

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Perusahaan" },
        { label: "Daftar Perusahaan PROPER" },
      ]}
    >
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col max-h-[calc(100dvh-8rem)]">
        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-zinc-100">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 mr-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">
                Daftar Perusahaan PROPER
              </span>
            </div>

            {/* Filter Peringkat */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-500 font-medium">
                Peringkat
              </span>
              <select
                value={peringkat}
                onChange={(e) =>
                  setPeringkat(e.target.value as PeringkatProper | "")
                }
                className="pl-2.5 pr-6 py-1.5 border border-zinc-200 rounded-lg text-[11px] text-zinc-600 outline-none focus:border-emerald-300 transition-all bg-white cursor-pointer"
              >
                <option value="">Semua Peringkat</option>
                {PERINGKAT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Line Bisnis */}
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] text-zinc-500 font-medium">
                Line Bisnis
              </span>
              <select
                value={liniBisnisId}
                onChange={(e) =>
                  setLiniBisnisId(
                    e.target.value ? Number(e.target.value) : "",
                  )
                }
                className="pl-2.5 pr-6 py-1.5 border border-zinc-200 rounded-lg text-[11px] text-zinc-600 outline-none focus:border-emerald-300 transition-all bg-white cursor-pointer"
              >
                <option value="">Semua Line Bisnis</option>
                {liniBisnisOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nama}
                  </option>
                ))}
              </select>
            </div>

            {/* Tombol Terapkan */}
            <button
              onClick={handleTerapkan}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-semibold rounded-sm transition-colors"
            >
              Terapkan
            </button>

            <MilikSayaToggle aktif={milikSaya} onChange={setMilikSaya} />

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
                placeholder="Cari kategori CPN atau nama perusahaan..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full sm:w-64 pl-7 pr-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all"
              />
            </div>
          </div>
        </div>

        {liniBisnisError && (
          <p role="alert" className="px-5 py-2 text-xs text-red-600">
            {liniBisnisError}
          </p>
        )}

        {/* Table */}
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="sticky top-0 z-10 bg-zinc-50">
              <tr className="border-b border-zinc-100 bg-zinc-50/60">
                <th style={STICKY[0]} className={`${stickyThCls} bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  No
                </th>
                <th style={STICKY[1]} className={`${stickyThCls} bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  No Induk
                </th>
                <th style={STICKY[2]} className={`${stickyThCls} bg-zinc-50 px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                  Perusahaan/Instansi
                </th>
                <th style={STICKY[3]} className={`${stickyThCls} px-3 py-2 text-[10px] font-bold text-center bg-blue-100 text-blue-700`}>
                  ENV
                </th>
                <th style={STICKY[4]} className={`${stickyThCls} px-3 py-2 text-[10px] font-bold text-center bg-emerald-100 text-emerald-800`}>
                  CSR
                </th>
                <th style={STICKY[5]} className={`${stickyThCls} px-3 py-2 text-[10px] font-bold text-center bg-purple-100 text-purple-800`}>
                  TSM
                </th>
                <th style={STICKY[6]} className={`${stickyThCls} px-3 py-2 text-[10px] font-bold text-center bg-yellow-100 text-yellow-800`}>
                  EPM
                </th>
                <th style={STICKY[7]} className={`${stickyThCls} ${stickyBatasCls} bg-zinc-50 px-3 py-2 text-[10px] font-semibold text-zinc-400 text-center`}>
                  Acc
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-80">
                  Alamat
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-20">
                  No. Telepon
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-36">
                  Email
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-64">
                  <button
                    type="button"
                    onClick={toggleSort}
                    className="inline-flex items-center gap-1 hover:text-zinc-600 transition-colors"
                  >
                    Tahun Peringkat
                    {sort === "asc" ? (
                      <ArrowUp className="w-3 h-3" />
                    ) : (
                      <ArrowDown className="w-3 h-3" />
                    )}
                  </button>
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-32">
                  Update
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-28">
                  Line of Biz
                </th>
                <th className="px-3 py-2 text-[10px] font-semibold text-zinc-400 text-left w-40">
                  Cust
                </th>
              </tr>
            </thead>

            <tbody aria-busy={loading}>
              {loading ? (
                <TableLoading columns={11} />
              ) : error || data.length === 0 ? (
                <tr>
                  <td
                    colSpan={15}
                    className="px-4 py-12 text-center text-xs text-zinc-400"
                  >
                    {error ?? "Tidak ada data tersedia."}
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr
                    key={row.noInduk}
                    className="group border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors"
                  >
                    <td style={STICKY[0]} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-400 align-top`}>
                      {(page - 1) * pagination.pageSize + i + 1}
                    </td>
                    <td style={STICKY[1]} className={`${stickyTdCls} px-4 py-3 text-xs align-top wrap-anywhere`}>
                      <Anchor
                        name={row.noInduk}
                        route={`/database/perusahaan/${row.noInduk}`}
                      />
                    </td>
                    <td style={STICKY[2]} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-700 align-top leading-relaxed wrap-anywhere`}>
                      <Dash>{row.namaPerusahaan}</Dash>
                    </td>
                    <td style={STICKY[3]} className={`${stickyTdCls} px-3 py-3 text-center align-top`}>
                      <AksesBadge val={row.env} color={AKSES_COLOR.env} />
                    </td>
                    <td style={STICKY[4]} className={`${stickyTdCls} px-3 py-3 text-center align-top`}>
                      <AksesBadge val={row.csr} color={AKSES_COLOR.csr} />
                    </td>
                    <td style={STICKY[5]} className={`${stickyTdCls} px-3 py-3 text-center align-top`}>
                      <AksesBadge val={row.tsm} color={AKSES_COLOR.tsm} />
                    </td>
                    <td style={STICKY[6]} className={`${stickyTdCls} px-3 py-3 text-center align-top`}>
                      <AksesBadge val={row.epm} color={AKSES_COLOR.epm} />
                    </td>
                    <td style={STICKY[7]} className={`${stickyTdCls} ${stickyBatasCls} px-3 py-3 text-center text-xs text-zinc-600 align-top wrap-anywhere`}>
                      <Dash>{row.acc}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top leading-relaxed max-w-[320px]">
                      <Dash>{row.alamat}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top leading-relaxed max-w-[90px] break-words">
                      <Dash>{row.telp}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top">
                      <Dash>{row.email}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top leading-relaxed max-w-[260px]">
                      <Dash>{row.tahunPeringkat}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top whitespace-nowrap">
                      {row.updatter ? (
                        <div className="flex flex-col">
                          <span>{formatTanggal(row.updateTerakhir)}</span>
                          <span className="text-[10px] text-zinc-400">
                            {row.updatter}
                          </span>
                        </div>
                      ) : (
                        formatTanggal(row.updateTerakhir)
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top">
                      <Dash>{row.liniBisnis}</Dash>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 align-top leading-relaxed max-w-[220px] break-words">
                      <Dash>{row.kategoriCpn}</Dash>
                    </td>
                  </tr>
                ))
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

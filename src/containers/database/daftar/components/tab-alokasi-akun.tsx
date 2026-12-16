"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { PageSizeSelect } from "@/components/base/page-size-select";
import SearchInput from "@/components/base/search-input";
import Anchor from "@/components/base/anchor";
import { usePermohonanHakAkses } from "@/hooks/use-perusahaan";
import { useCan } from "@/hooks/use-can";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

// Kolom kiri nempel saat tabel di-scroll ke samping. Lebar Perusahaan ikut
// layar (22vw) tapi dibatasi 180–340px; vw (bukan %) karena offset `left`
// kolom sesudahnya dihitung dari nilai yang sama.
const W_PERUSAHAAN = "clamp(180px, 22vw, 340px)";
const fixW = (w: number | string) => ({ width: w, minWidth: w, maxWidth: w });
const stickyThCls = "sticky z-[5] bg-zinc-50";
const stickyTdCls = "sticky z-[5] bg-white";
const stickyBatasCls =
  "border-r border-zinc-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]";
const STICKY_NO = { left: 0, ...fixW(72) }; // muat nomor urut 5 digit
const STICKY_INDUK = { left: 72, ...fixW(100) };
const STICKY_INSTANSI = { left: 172, ...fixW(W_PERUSAHAAN) };

export default function TabAlokasiAkun() {
  const tampil = usePrefixPegawai();
  const {
    data,
    pagination,
    loading,
    error,
    search,
    currentPage,
    handleSearch,
    handlePageChange,
    setLimit,
    refetch,
    updateStatus,
  } = usePermohonanHakAkses();

  // Backend sudah membatasi: tanpa izin update, daftar ini hanya berisi
  // pengajuan milik sendiri dan tombol proses akan ditolak 403. Di sini
  // tombolnya disembunyikan supaya tidak menjanjikan sesuatu yang ditolak.
  const bolehProses = useCan("hak_akses_perusahaan", "update");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const handleUpdateStatus = async (id: string, terima: boolean) => {
    setConfirmingId(id);
    try {
      await updateStatus(id, terima);
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col max-h-[calc(100dvh-8rem)]">
      {/* Toolbar */}
      <div className="px-5 py-4 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-3">
        <span className="font-bold text-zinc-800 text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          List Permohonan Hak Akses
        </span>
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="Cari permohonan..."
        />
      </div>

      {/* Error */}
      {error && (
        <div className="px-5 py-3 bg-red-50 border-b border-red-100 text-xs text-red-600 flex items-center justify-between">
          {error}
          <button onClick={refetch} className="underline font-medium">
            Coba lagi
          </button>
        </div>
      )}

      {/* Table */}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[900px]">
          <thead className="sticky top-0 z-10 bg-zinc-50">
            <tr className="border-b border-zinc-100 bg-zinc-50/60">
              <th style={STICKY_NO} className={`${stickyThCls} px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                No
              </th>
              <th style={STICKY_INDUK} className={`${stickyThCls} px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left`}>
                No Induk
              </th>
              <th style={STICKY_INSTANSI} className={`${stickyThCls} px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left ${stickyBatasCls}`}>
                Instansi
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Akun Di-Request
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Posisi Acc
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Status Posisi
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Nama Pengaju
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Akun Pengaju<br />di Instansi Ini
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Total Instansi<br />Pengaju
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Tanggal
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Status
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left">
                Diproses Oleh
              </th>
              <th className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left w-32">
                Konfirmasi
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={13}
                  className="text-center py-8 text-xs text-zinc-400"
                >
                  Memuat data...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={13}
                  className="text-center py-8 text-xs text-zinc-400"
                >
                  Tidak ada data tersedia.
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr
                  key={row.id}
                  className="border-b border-zinc-50 hover:bg-zinc-50/40 transition-colors"
                >
                  <td style={STICKY_NO} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-400`}>
                    {(currentPage - 1) * pagination.limit + index + 1}
                  </td>

                  {/* No Induk */}
                  <td style={STICKY_INDUK} className={`${stickyTdCls} px-4 py-3 text-xs leading-relaxed wrap-anywhere`}>
                    <Anchor
                      name={row.kodePerusahaan}
                      route={`/database/perusahaan/${row.kodePerusahaan}`}
                    />
                  </td>

                  {/* Instansi */}
                  <td style={STICKY_INSTANSI} className={`${stickyTdCls} px-4 py-3 text-xs text-zinc-700 font-medium leading-relaxed wrap-anywhere ${stickyBatasCls}`}>
                    {row.namaPerusahaan}
                  </td>

                  {/* Akun Di-Request */}
                  <td className="px-4 py-3 text-xs">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-semibold text-[10px]">
                      {row.jenisAkses}
                    </span>
                  </td>

                  {/* Posisi Acc */}
                  <td className="px-4 py-3 text-xs text-zinc-600">
                    {(row.pegawaiAssigned ?? []).filter((p) => p != null)
                      .length > 0 ? (
                      (row.pegawaiAssigned ?? [])
                        .filter((p) => p != null)
                        .map((p) => p.nama)
                        .join(", ")
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>

                  {/* Status Posisi: dipegang siapa, atau status MA/MU/AM */}
                  <td className="px-4 py-3 text-xs">
                    {row.pemegangSekarang ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 text-[10px] font-semibold">
                        Dipegang {row.pemegangSekarang.nama}
                      </span>
                    ) : row.statusPosisi ? (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          row.statusPosisi === "MA"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {row.statusPosisi}
                        {row.statusPosisi === "MA" ? " · bisa langsung" : " · perlu persetujuan"}
                      </span>
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>

                  {/* Nama Pengaju */}
                  <td className="px-4 py-3 text-xs text-zinc-600">
                    {row.pegawaiPengaju.nama}
                  </td>

                  {/* Akun yang sudah dipegang pengaju di instansi ini */}
                  <td className="px-4 py-3 text-xs">
                    {(row.aksesPengajuDiPerusahaan ?? []).length > 0 ? (
                      <span className="inline-flex flex-wrap gap-1">
                        {(row.aksesPengajuDiPerusahaan ?? []).map((j) => (
                          <span
                            key={j}
                            className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-semibold"
                          >
                            {j}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>

                  {/* Total instansi yang dipegang pengaju */}
                  <td className="px-4 py-3 text-xs text-zinc-600 tabular-nums">
                    {row.jumlahPerusahaanPengaju ?? 0}
                  </td>

                  {/* Tanggal */}
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {new Date(row.tanggal).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        row.status === "diterima"
                          ? "bg-emerald-50 text-emerald-600"
                          : row.status === "ditolak"
                            ? "bg-red-50 text-red-500"
                            : "bg-amber-50 text-amber-500"
                      }`}
                    >
                      {row.status === "diterima"
                        ? "Diterima"
                        : row.status === "ditolak"
                          ? "Ditolak"
                          : "Pending"}
                    </span>
                  </td>

                  {/* Diproses oleh */}
                  <td className="px-4 py-3 text-xs text-zinc-600">
                    {row.diprosesOleh ? (
                      <>
                        <span className="font-medium text-zinc-700">{tampil(row.diprosesOleh)}</span>
                        {row.tanggalKeputusan && (
                          <span className="block text-[10px] text-zinc-400">
                            {new Date(row.tanggalKeputusan).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>

                  {/* Konfirmasi */}
                  <td className="px-4 py-3 text-xs">
                    {row.status !== "pending" ? (
                      <span className="text-zinc-300">—</span>
                    ) : !bolehProses ? (
                      <span className="text-[11px] text-zinc-400">Menunggu admin</span>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleUpdateStatus(row.id, true)}
                          disabled={confirmingId === row.id}
                          className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-500 hover:bg-emerald-600 text-white rounded-md disabled:opacity-40 transition-colors"
                        >
                          Terima
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(row.id, false)}
                          disabled={confirmingId === row.id}
                          className="px-2.5 py-1 text-[10px] font-semibold border border-red-200 text-red-500 hover:bg-red-50 rounded-md disabled:opacity-40 transition-colors"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <PageSizeSelect
            value={pagination.limit}
            onChange={setLimit}
            disabled={loading}
          />
          <p className="text-[11px] text-zinc-400">
            Menampilkan{" "}
            {pagination.totalData === 0
              ? 0
              : (currentPage - 1) * pagination.limit + 1}
            –{Math.min(currentPage * pagination.limit, pagination.totalData)} dari{" "}
            {pagination.totalData} data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || loading}
            className="px-3 py-1.5 text-[11px] border border-zinc-200 rounded-lg text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ‹ Sebelumnya
          </button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
            (page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                disabled={loading}
                className={`px-3 py-1.5 text-[11px] border rounded-lg ${
                  page === currentPage
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                {page}
              </button>
            ),
          )}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === pagination.totalPages || loading}
            className="px-3 py-1.5 text-[11px] border border-zinc-200 rounded-lg text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Selanjutnya ›
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import AppLayout from "@/components/app-layout";
import TablePagination from "@/components/base/table-pagination";
import Notification from "@/components/base/notifications";
import { kodePelTgl, rupiah } from "@/lib/types/invoice-pelatihan";
import { PengirimanModal } from "./components/pengiriman-modal";
import { useBupotPajakManage } from "./manage";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function SortIcon() {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M7 15l5 5 5-5" />
      <path d="M7 9l5-5 5 5" />
    </svg>
  );
}

const bupotStyle: Record<string, string> = {
  Sudah: "bg-emerald-50 text-emerald-600",
  Belum: "bg-red-50 text-red-500",
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function BupotPajakContainer() {
  const m = useBupotPajakManage();

  return (
    <AppLayout breadcrumbs={[
      { label: "Accounting", href: "/accounting" },
      { label: "Rekap Pengiriman dan Bupot Pajak" },
    ]}>
      {m.notif && (
        <Notification
          key={m.notif.key}
          message={m.notif.message}
          type={m.notif.type}
          onClose={() => m.setNotif(null)}
        />
      )}
      {m.terpilih && (
        <PengirimanModal
          key={m.terpilih.id}
          row={m.terpilih}
          saving={m.saving}
          onClose={() => m.setTerpilih(null)}
          onSubmit={m.simpan}
        />
      )}
      <div className="p-6">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="px-5 pt-5 pb-4 border-b border-zinc-100 space-y-3">
              {/* Title */}
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                  >
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 3H8a2 2 0 0 0-2 2v2h12V5a2 2 0 0 0-2-2z" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                    <line x1="8" y1="16" x2="12" y2="16" />
                  </svg>
                </div>
                <p className="font-bold text-zinc-800 text-sm">
                  Rekap Pengiriman dan Bupot Pajak
                </p>
              </div>

              {/* Filters row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 font-medium">
                    Bulan
                  </span>
                  <input
                    type="month"
                    value={m.bulan}
                    onChange={(e) => m.setBulan(e.target.value)}
                    className="border border-zinc-200 rounded-lg px-3 py-1.5 text-xs text-zinc-700 outline-none focus:border-emerald-300 w-40"
                  />
                  <button
                    onClick={m.applyFilters}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Terapkan
                  </button>
                </div>

                {/* Search */}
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
                    value={m.cari}
                    onChange={(e) => m.setCari(e.target.value)}
                    className="pl-7 pr-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 w-48"
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  {/* Row 1: main headers + Pengiriman group */}
                  <tr className="border-b border-zinc-100">
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        No <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        Instansi <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left whitespace-nowrap"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        No. Invoice <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left whitespace-nowrap"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        Kode. Pel/Tgl <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        Harga <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        Bayar <SortIcon />
                      </span>
                    </th>
                    {/* Pengiriman group */}
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-center"
                      colSpan={3}
                    >
                      Pengiriman
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left"
                      rowSpan={2}
                    >
                      <span className="flex items-center gap-1">
                        Bupot <SortIcon />
                      </span>
                    </th>
                    <th
                      className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-right"
                      rowSpan={2}
                    >
                      Aksi
                    </th>
                  </tr>
                  {/* Row 2: Pengiriman sub-headers */}
                  <tr className="border-b border-zinc-100">
                    <th className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        Berkas <SortIcon />
                      </span>
                    </th>
                    <th className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        Ditujukan <SortIcon />
                      </span>
                    </th>
                    <th className="px-4 py-2 text-[11px] font-semibold text-zinc-400 text-left whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        Penerima <SortIcon />
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(m.loading || m.error ? [] : m.data).map((row, i) => (
                    <tr
                      key={row.id}
                      className="border-b border-zinc-50 hover:bg-zinc-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {(m.page - 1) * m.limit + i + 1}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700 font-medium">
                        {row.instansi ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 whitespace-nowrap">
                        {row.noInvoice}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 whitespace-pre-line">
                        {kodePelTgl(row)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700 whitespace-nowrap">
                        {rupiah(row.harga)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700">
                        {rupiah(row.bayar)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {row.pengiriman?.berkas ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {row.pengiriman?.ditujukan ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {row.pengiriman?.penerima ?? "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${bupotStyle[row.pengiriman?.bupot ? "Sudah" : "Belum"]}`}
                        >
                          {row.pengiriman?.bupot ? "Sudah" : "Belum"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => m.setTerpilih(row)}
                          className="text-[11px] text-emerald-500 hover:text-emerald-600 font-semibold transition-colors"
                        >
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(m.loading || m.error || m.data.length === 0) && (
                    <tr>
                      <td
                        colSpan={11}
                        className={`px-4 py-8 text-center text-xs ${m.error ? "text-red-500" : "text-zinc-400"}`}
                      >
                        {m.loading ? "Memuat data..." : m.error ?? "Tidak ada data ditemukan"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <TablePagination
              page={m.page}
              limit={m.limit}
              onLimitChange={m.setLimit}
              total={m.total}
              totalPages={m.totalPages}
              onPageChange={m.setPage}
              disabled={m.loading}
            />
          </div>
        </div>
    </AppLayout>
  );
}

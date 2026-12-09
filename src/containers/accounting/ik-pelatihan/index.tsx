"use client";

import { FileText } from "lucide-react";
import AppLayout from "@/components/app-layout";
import TablePagination from "@/components/base/table-pagination";
import Link from "next/link";
import { kodePelTgl, rupiah, type InvoicePelatihanItem } from "@/lib/types/invoice-pelatihan";
import { useIKPelatihanManage } from "./manage";

const STATUS_OPTIONS = [
  { value: "belum", label: "B. Bayar" },
  { value: "lunas", label: "Lunas" },
];

// ---------------------------------------------------------------------------
// Status badge
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: InvoicePelatihanItem["status"] }) {
  const styles = {
    Lunas: "text-emerald-600 font-semibold",
    "B. Bayar": "text-zinc-600",
  };
  return <span className={`text-xs ${styles[status]}`}>{status}</span>;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function DaftarInvoiceKwitansiPage() {
  const m = useIKPelatihanManage();

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Keuangan", href: "/keuangan" },
        { label: "Daftar Invoice/Kwitansi Pelatihan" },
      ]}
    >
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-3 border-b border-zinc-100">
          <div className="flex flex-wrap items-center gap-2">
            {/* Title */}
            <div className="flex items-center gap-2 mr-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">
                Daftar Invoice/Kwitansi Pelatihan
              </span>
            </div>

            {/* Bulan */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-500 font-medium">
                Bulan
              </span>
              <input
                type="month"
                value={m.bulan}
                onChange={(e) => m.setBulan(e.target.value)}
                className="pl-2.5 pr-2 py-1.5 border border-zinc-200 rounded-lg text-[11px] text-zinc-600 outline-none focus:border-emerald-300 transition-all bg-white cursor-pointer"
              />
            </div>

            {/* Status Bayar */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-500 font-medium">
                Status Bayar
              </span>
              <select
                value={m.statusBayar}
                onChange={(e) => m.setStatusBayar(e.target.value)}
                className="pl-2.5 pr-7 py-1.5 border border-zinc-200 rounded-lg text-[11px] text-zinc-600 outline-none focus:border-emerald-300 transition-all bg-white appearance-none cursor-pointer"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%23a1a1aa' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 6px center",
                }}
              >
                <option value="">Pilih Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Terapkan */}
            <button
              onClick={m.applyFilters}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-semibold rounded-lg transition-colors"
            >
              Terapkan
            </button>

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
                value={m.cari}
                onChange={(e) => m.setCari(e.target.value)}
                className="w-full sm:w-52 pl-7 pr-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/60">
                <th className="px-4 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-10">
                  No ↕
                </th>
                <th className="px-4 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-36">
                  No. Kwitansi
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-40">
                  No. Invoice
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-36">
                  Nama
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-40">
                  Instansi
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-32">
                  Kode. Pel/Tgl
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-28">
                  Harga
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-16">
                  Bayar
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-14">
                  ACC
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-20">
                  Status
                </th>
                <th className="px-3 py-2.5 text-[10px] font-semibold text-zinc-400 text-left w-16">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {m.loading || m.error || m.data.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className={`px-4 py-12 text-center text-xs ${m.error ? "text-red-500" : "text-zinc-400"}`}
                  >
                    {m.loading ? "Memuat data..." : m.error ?? "Tidak ada data tersedia."}
                  </td>
                </tr>
              ) : (
                m.data.map((row, i) => (
                  <tr
                    key={row.id}
                    className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors align-top"
                  >
                    <td className="px-4 py-3 text-xs text-zinc-400">
                      {(m.page - 1) * m.limit + i + 1}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600">
                      {row.noKwitansi ?? (
                        <span className="text-zinc-300">–</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 whitespace-nowrap">
                      {row.noInvoice}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-700 leading-relaxed">
                      {row.nama}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 leading-relaxed">
                      {row.instansi ?? "-"}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 whitespace-pre-line leading-relaxed">
                      {kodePelTgl(row)}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-700 font-medium whitespace-nowrap">
                      {rupiah(row.harga)}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">
                      {rupiah(row.bayar)}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600 font-medium">
                      {row.acc ?? "-"}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-3 py-3">
                      <Link
                        href={`/input/${encodeURIComponent(row.noJadwal)}/invoice/${row.id}`}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        Update
                      </Link>
                    </td>
                  </tr>
                ))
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
    </AppLayout>
  );
}

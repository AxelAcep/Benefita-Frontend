"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import AppLayout from "@/components/app-layout";
import Anchor from "@/components/base/anchor";
import TableLoading from "@/components/base/table-loading";
import TablePagination from "@/components/base/table-pagination";
import { BIDANG_AKUN } from "@/lib/types/customer-training";
import { useKebutuhanTrainingManage } from "./manage";

const TH = "px-4 py-3 text-left text-xs font-semibold text-zinc-500";
const TD = "px-4 py-3 text-xs text-zinc-600 align-top";
const DETAIL_ROUTES: Record<string, string> = {
  PERUSAHAAN: "perusahaan", RUMAH_SAKIT: "rumah-sakit", PEMDA: "pemda",
  SEKOLAH: "sekolah", INSTANSI_DAERAH: "instansi-daerah",
};

// No sampai EPM nempel di kiri; sisanya scroll ke samping. Lebar Perusahaan
// ikut layar (22vw) tapi dibatasi 180–340px; pakai vw (bukan %) karena offset
// `left` kolom sesudahnya dihitung dari nilai yang sama.
const W_PERUSAHAAN = "clamp(180px, 22vw, 340px)";
const fix = (w: number | string) => ({ width: w, minWidth: w, maxWidth: w });
// Lebar kolom sebelum Perusahaan (W_KIRI) dan sesudahnya (W_KANAN).
const W_KIRI = [72, 100];
const W_KANAN: number[] = [80, 56, 56, 56, 56];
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

const STICKY_TH = "sticky z-[5] bg-zinc-50";
// Header "Akun" membentang di atas ENV–EPM, jadi ikut nempel selebar 4 kolom.
const STICKY_AKUN = { ...STICKY[4], ...fix(4 * 56) };

export default function KebutuhanTrainingContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useKebutuhanTrainingManage(pageSize);
  return (
    <AppLayout breadcrumbs={[{ label: "Perusahaan" }, { label: "Kebutuhan Training" }]}>
      <div className="flex max-h-[calc(100dvh-8rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-100 px-5 py-4">
          <h1 className="text-sm font-bold text-zinc-800">Kebutuhan Training</h1>
          <label className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
            Kode Pelatihan
            <select value={m.kodeTraining} onChange={(e) => m.changeKode(e.target.value)} disabled={m.optionsLoading}
              className="w-full max-w-80 rounded-lg border border-zinc-200 px-3 py-2 sm:w-80 disabled:opacity-60">
              <option value="">{m.optionsLoading ? "Memuat kode pelatihan..." : "Pilih kode pelatihan"}</option>
              {m.options.map((o) => <option key={o.kode} value={o.kode}>{o.kode} — {o.judulTraining}</option>)}
            </select>
          </label>
          <input aria-label="Cari perusahaan" placeholder="Cari perusahaan, no induk, lini bisnis..."
            value={m.search} onChange={(e) => m.changeSearch(e.target.value)}
            className="ml-auto w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs sm:w-64" />
          {m.optionsError && <p role="alert" className="w-full text-xs text-red-600">{m.optionsError}</p>}
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[1150px]">
            <thead className="sticky top-0 z-10 border-b border-zinc-100 bg-zinc-50">
              <tr>
                <th rowSpan={2} style={STICKY[0]} className={`${TH} ${STICKY_TH}`}>No.</th>
                <th rowSpan={2} style={STICKY[1]} className={`${TH} ${STICKY_TH}`}>No. Induk</th>
                <th rowSpan={2} style={STICKY[2]} className={`${TH} ${STICKY_TH}`}>Perusahaan</th>
                <th rowSpan={2} style={STICKY[3]} className={`${TH} ${STICKY_TH} text-center`}>Total Peserta</th>
                <th colSpan={4} style={STICKY_AKUN} className={`${TH} ${STICKY_TH} ${stickyBatasCls} text-center`}>Akun</th>
                <th rowSpan={2} className={TH}>Line of Business</th>
                <th rowSpan={2} className={TH}>Kebutuhan Training</th>
              </tr>
              <tr>{BIDANG_AKUN.map((field, fi) => <th key={field} style={STICKY[4 + fi]}
                className={`${TH} ${STICKY_TH} text-center ${fi === BIDANG_AKUN.length - 1 ? stickyBatasCls : ""}`}>{field.toUpperCase()}</th>)}</tr>
            </thead>
            <tbody aria-busy={m.loading}>
              {m.loading ? <TableLoading columns={10} /> : !m.kodeTraining || m.error || m.data.length === 0 ? (
                <tr><td colSpan={10} className="px-5 py-12 text-center text-sm text-zinc-500">
                  <span role={m.error ? "alert" : "status"} className={m.error ? "text-red-600" : undefined}>
                    {!m.kodeTraining ? "Pilih kode pelatihan untuk melihat kebutuhan training perusahaan." : m.error || "Tidak ada perusahaan yang cocok."}
                  </span>
                </td></tr>
              ) : m.data.map((row, index) => (
                <tr key={row.noInduk} className="group border-b border-zinc-100 hover:bg-zinc-50/60">
                  <td style={STICKY[0]} className={`${TD} ${stickyTdCls}`}>{(m.page - 1) * pageSize + index + 1}</td>
                  <td style={STICKY[1]} className={`${TD} ${stickyTdCls} wrap-anywhere`}>{row.noInduk}</td>
                  <td style={STICKY[2]} className={`${TD} ${stickyTdCls} leading-relaxed wrap-anywhere`}><Anchor name={row.perusahaan || row.noInduk}
                    route={`/database/${DETAIL_ROUTES[row.jenisInstansi] || "perusahaan"}/${encodeURIComponent(row.noInduk)}`} /></td>
                  <td style={STICKY[3]} className={`${TD} ${stickyTdCls} text-center`}>{row.totalPeserta}</td>
                  {BIDANG_AKUN.map((field, fi) => <td key={field} style={STICKY[4 + fi]}
                    className={`${TD} ${stickyTdCls} text-center font-semibold ${fi === BIDANG_AKUN.length - 1 ? stickyBatasCls : ""}`}>{row.akun[field]?.kode || "–"}</td>)}
                  <td className={`${TD} min-w-48`}>{row.lineOfBusiness || "–"}</td>
                  <td className={`${TD} min-w-80 max-w-md break-all`}>{row.kebutuhanTrainingMentah || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {m.kodeTraining && !m.loading && !m.error && <TablePagination page={m.page} limit={pageSize} onLimitChange={setPageSize}
          total={m.pagination.total} totalPages={m.pagination.totalPages} onPageChange={m.setPage} />}
      </div>
    </AppLayout>
  );
}

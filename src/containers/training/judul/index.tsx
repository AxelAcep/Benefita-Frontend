"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import { Can } from "@/components/base/can";
import AppLayout from "@/components/app-layout";
import Notification from "@/components/base/notifications";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { Download, Pencil, Plus, X } from "lucide-react";
import {
  urlBrosur,
  type JudulTrainingListItem,
} from "@/lib/types/judul-training";
import { JudulForm } from "./form";
import { useJudulManage } from "./manage";

const rupiah = (n: number) => n.toLocaleString("id-ID");

const selectCls =
  "h-9 w-36 pl-2 pr-6 border border-zinc-200 rounded-lg text-xs text-zinc-600 outline-none focus:border-emerald-300 bg-white appearance-none cursor-pointer";

export default function JudulTrainingContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useJudulManage(pageSize);

  const columns: ColumnDef<JudulTrainingListItem>[] = [
    {
      key: "no",
      label: "No",
      sticky: "auto",
      render: (_v, _row, i) => (
        <span className="text-zinc-400 font-medium">
          {(m.page - 1) * pageSize + i + 1}
        </span>
      ),
    },
    { key: "kode", label: "Kode", sortable: true, sticky: 96 },
    {
      key: "judulTraining",
      label: "Judul Training",
      sortable: true,
      // No sampai Judul nempel di kiri; judul turun baris, maksimal 3 baris.
      sticky: "clamp(220px, 24vw, 360px)",
      render: (v) => (
        <span className="line-clamp-3 leading-relaxed" title={(v as string | null) ?? undefined}>
          {(v as string | null) ?? "-"}
        </span>
      ),
    },
    { key: "tipe", label: "Tipe", sortable: true },
    {
      key: "hari",
      label: "Hari",
      headerClassName: "text-center",
      className: "text-center",
    },
    {
      key: "biaya",
      label: "Biaya Online / Offline",
      render: (_v, row) => (
        <span className="text-zinc-600">
          {rupiah(row.biayaOnline)} / {rupiah(row.biayaOffline)}
        </span>
      ),
    },
    {
      key: "batch",
      label: "BATCH",
      headerClassName: "text-center",
      className: "text-center font-semibold text-zinc-700",
    },
    {
      key: "brosur",
      label: "BROSUR",
      headerClassName: "text-center",
      className: "text-center",
      render: (_v, row) => {
        // Tiga macam materi; yang tidak ada tampil kelabu, bukan hilang.
        const berkas: { label: string; url: string | null }[] = [
          { label: "pdf", url: urlBrosur(row.brosurPdf ?? row.brosur) },
          { label: "jpg", url: urlBrosur(row.brosurJpg) },
          { label: "wa", url: urlBrosur(row.flyerWa) },
        ];
        return (
          <div className="flex items-center justify-center gap-2">
            <Can modul="training" aksi="update">
              <button
                onClick={() => m.openEdit(row)}
                aria-label={`Edit ${row.kode}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-emerald-600 transition-colors"
              >
                <Pencil className="w-3 h-3" />
                edit
              </button>
            </Can>
            {berkas.map(({ label, url }) =>
              url ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500 hover:text-emerald-700 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  {label}
                </a>
              ) : (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-300 cursor-not-allowed"
                >
                  <Download className="w-3 h-3" />
                  {label}
                </span>
              ),
            )}
          </div>
        );
      },
    },
  ];

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Training" },
        { label: "Manajemen Judul Training" },
      ]}
    >
      {m.notif && (
        <Notification
          key={m.notif.key}
          message={m.notif.message}
          type={m.notif.type}
          onClose={m.clearNotif}
        />
      )}

      <div className="space-y-4">
        <DataTable
          fitScreen
          columns={columns}
          data={m.data}
          totalData={m.total}
          currentPage={m.page}
          totalPages={m.totalPages}
          pageSize={pageSize} onPageSizeChange={setPageSize}
          onPageChange={m.setPage}
          searchPlaceholder="Cari judul, kode, tipe..."
          searchValue={m.search}
          onSearchChange={m.setSearch}
          isLoading={m.loading}
          filterSlot={
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 font-medium">Tipe</span>
                <div className="relative">
                  <select
                    value={m.draftTipe}
                    onChange={(e) => m.setDraftTipe(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Pilih Tipe</option>
                    {m.tipeList.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 text-[10px]">
                    ▾
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 font-medium">Kode</span>
                <input
                  type="text"
                  placeholder="Ketik kode..."
                  value={m.draftKode}
                  onChange={(e) => m.setDraftKode(e.target.value.toUpperCase())}
                  // Enter juga menerapkan filter, supaya tidak harus
                  // memindahkan tangan ke tombol.
                  onKeyDown={(e) => {
                    if (e.key === "Enter") m.terapkanFilter();
                  }}
                  className="h-9 w-36 pl-2 pr-3 border border-zinc-200 rounded-lg text-xs text-zinc-600 outline-none focus:border-emerald-300 bg-white"
                />
              </div>

              <button
                onClick={m.terapkanFilter}
                className="h-8 px-3 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
              >
                Terapkan
              </button>

              {m.adaFilter && (
                <button
                  onClick={m.resetFilter}
                  className="h-8 px-3 rounded-lg text-xs font-semibold border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Reset
                </button>
              )}

              <Can modul="training" aksi="create">
                <button
                  onClick={m.openAdd}
                  className="h-8 px-3 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </Can>
            </div>
          }
          actionSlot={
            <button
              onClick={m.downloadJadwal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-500 text-emerald-500 hover:bg-emerald-50 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Jadwal Tahun 2026
            </button>
          }
        />
      </div>

      <Can modul="training" aksi={m.isEdit ? "update" : "create"}>
        <JudulForm
          open={m.modalOpen}
          onClose={m.closeModal}
          onSubmit={m.save}
          initialData={m.formValues}
          isLoading={m.isSaving}
          tipeList={m.tipeList}
          brosurLama={m.brosurLama}
        />
      </Can>
    </AppLayout>
  );
}

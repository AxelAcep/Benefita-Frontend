"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import { useCan } from "@/hooks/use-can";
import { Can } from "@/components/base/can";
import AppLayout from "@/components/app-layout";
import Notification from "@/components/base/notifications";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { Pencil, Plus } from "lucide-react";
import type { Trainer } from "@/lib/types/trainer";
import { TrainerDetailModal } from "./components/detail-modal";
import { TrainerForm } from "./form";
import { useTrainerManage } from "./manage";

// Data lama sering menaruh beberapa nomor/email dalam satu kolom
// ("0818… (Rahmad); 0813… (Ayub)"). Dipecah per baris supaya kolom tidak
// melebar. Lebar dikunci di div karena max-width pada <td> diabaikan browser.
function Daftar({ nilai, pemisah, lebar, className = "" }: {
  nilai: unknown;
  pemisah?: RegExp;
  lebar: string;
  className?: string;
}) {
  const teks = String(nilai ?? "");
  const isi = (pemisah ? teks.split(pemisah) : [teks]).map((x) => x.trim()).filter(Boolean);
  if (isi.length === 0) return <span className="text-zinc-300">-</span>;
  return (
    <div className={`${lebar} whitespace-normal wrap-anywhere leading-relaxed ${className}`}>
      {isi.map((x, i) => <div key={i}>{x}</div>)}
    </div>
  );
}

export default function TrainerContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useTrainerManage(pageSize);
  const canUpdate = useCan("training", "update");

  const columns: ColumnDef<Trainer>[] = [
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
    { key: "kode", label: "Kode", sortable: true, sticky: 80 },
    {
      key: "nama",
      label: "Nama",
      sortable: true,
      // No sampai Nama nempel di kiri; sisanya scroll ke samping.
      sticky: 180,
      render: (v) => (
        <span className="font-semibold text-zinc-700">{String(v)}</span>
      ),
    },
    {
      key: "hp",
      label: "HP",
      className: "whitespace-normal",
      render: (v) => <Daftar nilai={v} pemisah={/[;,]/} lebar="w-[170px]" />,
    },
    {
      key: "email",
      label: "Email",
      className: "whitespace-normal",
      render: (v) => (
        <Daftar nilai={v} pemisah={/[;,/\s]+/} lebar="w-[200px]" className="text-emerald-600" />
      ),
    },
    {
      key: "kantor",
      label: "Kantor",
      sortable: true,
      className: "whitespace-normal",
      render: (v) => <Daftar nilai={v} lebar="w-[200px]" />,
    },
    {
      key: "referensi",
      label: "Referensi",
      // Semua referensi tampil (bisa puluhan) dan turun ke bawah. Lebar dikunci
      // di div, bukan di <td>: max-width pada sel tabel diabaikan browser,
      // jadi sel melebar selebar semua tag dijejer satu baris.
      className: "whitespace-normal",
      render: (_v, row) => (
        <div className="flex w-[420px] flex-wrap items-center gap-1">
          {row.referensi.map((ref) => (
            <span
              key={ref}
              className="inline-block max-w-full wrap-anywhere px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 text-zinc-500"
            >
              {ref}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "subyekKhusus",
      label: "Subyek Khusus",
      className: "whitespace-normal",
      render: (v) =>
        v ? (
          <div className="w-[240px] line-clamp-2 leading-relaxed" title={String(v)}>{String(v)}</div>
        ) : (
          <span className="text-zinc-300">-</span>
        ),
    },
    {
      key: "jumlahHari",
      label: "Jumlah Hari",
      sortable: true,
      headerClassName: "text-center",
      className: "text-center font-semibold text-zinc-700",
      render: (v) => (v === null ? "-" : String(v)),
    },
    {
      key: "statusAktif",
      label: "Status",
      headerClassName: "text-center",
      className: "text-center",
      render: (_v, row) => (
        <span
          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
            row.statusAktif
              ? "bg-emerald-50 text-emerald-600"
              : "bg-zinc-100 text-zinc-500"
          }`}
        >
          {row.statusAktif ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
    {
      key: "aksi",
      label: "Aksi",
      render: (_v, row) => (
        <div className="flex items-center gap-3 whitespace-nowrap">
          <button
            onClick={() => m.openDetail(row)}
            className="text-[11px] font-semibold text-emerald-500 hover:text-emerald-700 transition-colors"
          >
            Lihat Detail →
          </button>
          <Can modul="training" aksi="update">
            <button
              onClick={() => m.openEdit(row)}
              aria-label={`Edit ${row.nama}`}
              title="Edit"
              className="text-zinc-500 hover:text-emerald-600 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <AppLayout
      breadcrumbs={[{ label: "Training" }, { label: "Manajemen Trainer" }]}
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
          searchPlaceholder="Cari kode, nama, HP, kantor..."
          searchValue={m.search}
          onSearchChange={m.setSearch}
          isLoading={m.loading}
          actionSlot={
            <div className="flex items-center gap-2">
              <select
                value={m.status}
                onChange={(e) => m.setStatus(e.target.value)}
                className="px-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-600 outline-none focus:border-emerald-300"
              >
                <option value="">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
              <Can modul="training" aksi="create">
                <button
                  onClick={m.openAdd}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Data Trainer
                </button>
              </Can>
            </div>
          }
        />

        <TrainerDetailModal
          open={m.detailOpen}
          onClose={m.closeDetail}
          onEdit={canUpdate ? m.detailKeEdit : undefined}
          data={m.detail}
          loading={m.detailLoading}
        />

        <Can modul="training" aksi={m.isEdit ? "update" : "create"}>
          <TrainerForm
            open={m.formOpen}
            onClose={m.closeForm}
            onSubmit={m.save}
            initialData={m.formValues}
            isLoading={m.isSaving}
          />
        </Can>
      </div>
    </AppLayout>
  );
}

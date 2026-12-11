"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import { Can } from "@/components/base/can";
import AppLayout from "@/components/app-layout";
import Notification from "@/components/base/notifications";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/base/confirm-modal";
import type { TUK } from "@/lib/types/tuk";
import { TUKForm } from "./form";
import { useTUKManage } from "./manage";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

function tanggal(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const teks = (v: unknown) => (v ? String(v) : "-");

export default function TUKContainer() {
  const tampil = usePrefixPegawai();
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useTUKManage(pageSize);

  const columns: ColumnDef<TUK>[] = [
    {
      key: "no",
      label: "No",
      render: (_v, _row, i) => (m.page - 1) * pageSize + i + 1,
    },
    { key: "noSK", label: "No SK", render: (v) => String(v) },
    { key: "noPenetapan", label: "No Penetapan", render: teks },
    { key: "nama", label: "Nama TUK", render: (v) => String(v) },
    { key: "alamat", label: "Alamat", render: (v) => String(v) },
    { key: "telp", label: "Telp", render: teks },
    {
      key: "tglSanggup",
      label: "Tgl Kesanggupan",
      render: (v) => tanggal(v as string | null),
    },
    {
      key: "pegawai",
      label: "Updater",
      render: (_v, row) => tampil(row.pegawai) || "-",
    },
    {
      key: "aksi",
      label: "Aksi",
      render: (_v, row) => (
        <div className="flex items-center gap-2">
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
          <Can modul="training" aksi="delete">
            <button
              onClick={() => m.askDelete(row)}
              aria-label={`Hapus ${row.nama}`}
              title="Hapus"
              className="text-zinc-500 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Training", href: "/training" },
        { label: "Input TUK" },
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

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Input TUK</h1>
      </div>

      <DataTable
        columns={columns}
        data={m.data}
        totalData={m.total}
        currentPage={m.page}
        totalPages={m.totalPages}
        pageSize={pageSize} onPageSizeChange={setPageSize}
        onPageChange={m.setPage}
        searchValue={m.search}
        onSearchChange={m.setSearch}
        searchPlaceholder="Cari nama, No SK, atau alamat..."
        isLoading={m.loading}
        actionSlot={
          <Can modul="training" aksi="create">
            <button
              onClick={m.openAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Data TUK
            </button>
          </Can>
        }
      />

      <Can modul="training" aksi={m.isEdit ? "update" : "create"}>
        <TUKForm
          open={m.modalOpen}
          onClose={m.closeModal}
          onSubmit={m.save}
          initialData={m.editValues}
          isLoading={m.isSaving}
        />
      </Can>

      <Can modul="training" aksi="delete">
        <ConfirmModal
          isOpen={!!m.hapusTarget}
          title="Hapus Data TUK"
          message={`Data TUK "${m.namaHapus}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
          onConfirm={m.confirmDelete}
          onCancel={m.cancelDelete}
          loading={m.isDeleting}
        />
      </Can>
    </AppLayout>
  );
}

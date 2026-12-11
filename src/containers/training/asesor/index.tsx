"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import { Can } from "@/components/base/can";
import AppLayout from "@/components/app-layout";
import Notification from "@/components/base/notifications";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/base/confirm-modal";
import type { Asesor } from "@/lib/types/asesor";
import { AsesorForm } from "./form";
import { useAsesorManage } from "./manage";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

const teks = (v: unknown) => (v ? String(v) : "-");

export default function AsesorContainer() {
  const tampil = usePrefixPegawai();
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useAsesorManage(pageSize);

  const columns: ColumnDef<Asesor>[] = [
    {
      key: "no",
      label: "No",
      render: (_v, _row, i) => (m.page - 1) * pageSize + i + 1,
    },
    { key: "nama", label: "Nama Asesor", render: (v) => String(v) },
    { key: "noRegAsesor", label: "No Reg Asesor", render: teks },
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
        { label: "Input Asesor" },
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
        <h1 className="text-lg font-semibold">Input Asesor</h1>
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
        searchPlaceholder="Cari nama atau No Reg Asesor..."
        isLoading={m.loading}
        actionSlot={
          <Can modul="training" aksi="create">
            <button
              onClick={m.openAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Data Asesor
            </button>
          </Can>
        }
      />

      <Can modul="training" aksi={m.isEdit ? "update" : "create"}>
        <AsesorForm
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
          title="Hapus Data Asesor"
          message={`Data Asesor "${m.namaHapus}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
          onConfirm={m.confirmDelete}
          onCancel={m.cancelDelete}
          loading={m.isDeleting}
        />
      </Can>
    </AppLayout>
  );
}

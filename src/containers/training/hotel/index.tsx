"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import { Can } from "@/components/base/can";
import AppLayout from "@/components/app-layout";
import Notification from "@/components/base/notifications";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/base/confirm-modal";
import type { Hotel } from "@/lib/types/hotel";
import { HotelForm } from "./form";
import { useHotelManage } from "./manage";

const teks = (v: unknown) =>
  v === null || v === undefined || v === "" ? "-" : String(v);

const rupiah = (v: unknown) =>
  typeof v === "number" ? v.toLocaleString("id-ID") : teks(v);

export default function HotelContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useHotelManage(pageSize);

  const columns: ColumnDef<Hotel>[] = [
    {
      key: "no",
      label: "No",
      render: (_v, _row, i) => (m.page - 1) * pageSize + i + 1,
    },
    { key: "kota", label: "Kota", render: (v) => String(v) },
    { key: "kodeHotel", label: "Kode Hotel", render: (v) => String(v) },
    { key: "namaHotel", label: "Nama Hotel", render: (v) => String(v) },
    { key: "alamat", label: "Alamat Hotel", render: (v) => String(v) },
    { key: "telepon", label: "Telepon", render: (v) => String(v) },
    { key: "fax", label: "Fax", render: teks },
    { key: "pubRate", label: "Pub Rate", render: rupiah },
    { key: "corRate", label: "Corporate", render: rupiah },
    {
      key: "aksi",
      label: "Aksi",
      render: (_v, row) => (
        <div className="flex items-center gap-2">
          <Can modul="training" aksi="update">
            <button
              onClick={() => m.openEdit(row)}
              aria-label={`Edit ${row.namaHotel}`}
              title="Edit"
              className="text-zinc-500 hover:text-emerald-600 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </Can>
          <Can modul="training" aksi="delete">
            <button
              onClick={() => m.askDelete(row)}
              aria-label={`Hapus ${row.namaHotel}`}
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
        { label: "Manajemen Hotel" },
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
        <h1 className="text-lg font-semibold">Manajemen Hotel</h1>
      </div>

      <DataTable
        fitScreen
        columns={columns}
        data={m.data}
        totalData={m.total}
        currentPage={m.page}
        totalPages={m.totalPages}
        pageSize={pageSize} onPageSizeChange={setPageSize}
        onPageChange={m.setPage}
        searchValue={m.search}
        onSearchChange={m.setSearch}
        searchPlaceholder="Cari kode, nama, atau alamat hotel..."
        isLoading={m.loading}
        filterSlot={
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500 shrink-0">Kota</span>
            <select
              value={m.kota || "all"}
              onChange={(e) =>
                m.setKota(e.target.value === "all" ? "" : e.target.value)
              }
              className="pl-3 pr-7 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all bg-white"
            >
              <option value="all">Pilih Kota</option>
              {m.kotaList.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        }
        actionSlot={
          <Can modul="training" aksi="create">
            <button
              onClick={m.openAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Data Hotel
            </button>
          </Can>
        }
      />

      <Can modul="training" aksi={m.isEdit ? "update" : "create"}>
        <HotelForm
          open={m.modalOpen}
          onClose={m.closeModal}
          onSubmit={m.save}
          initialData={m.editValues}
          isLoading={m.isSaving}
          kotaList={m.kotaList}
        />
      </Can>

      <Can modul="training" aksi="delete">
        <ConfirmModal
          isOpen={!!m.hapusTarget}
          title="Hapus Data Hotel"
          message={`Data Hotel "${m.namaHapus}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
          onConfirm={m.confirmDelete}
          onCancel={m.cancelDelete}
          loading={m.isDeleting}
        />
      </Can>
    </AppLayout>
  );
}

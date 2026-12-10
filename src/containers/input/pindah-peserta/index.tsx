"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import AppLayout from "@/components/app-layout";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { useTablePageSize } from "@/hooks/use-table-page-size";
import { Can } from "@/components/base/can";
import { PindahPesertaDialog, tanggalPindah } from "@/components/base/pindah-peserta-dialog";
import type { PesertaPindah } from "@/lib/types/pindah-peserta";
import { usePindahPesertaManage } from "./manage";

function PindahPesertaJadwal({ noJadwal }: { noJadwal: string }) {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = usePindahPesertaManage(noJadwal, pageSize);
  const href = `/input/${encodeURIComponent(noJadwal)}`;

  const columns: ColumnDef<PesertaPindah>[] = [
    { key: "pilih", label: "Pilih", render: (_v, row) => <Can modul="input" aksi="update">
      <input type="checkbox" aria-label={`Pilih ${row.nama}`} checked={m.selected.includes(row.id)}
        disabled={!m.data?.tujuan || m.saving} onChange={() => m.toggle(row.id)} className="h-4 w-4 accent-emerald-600" />
    </Can> },
    { key: "no", label: "No", render: (_v, _row, i) => (m.currentPage - 1) * pageSize + i + 1 },
    { key: "nama", label: "Nama", className: "font-medium" },
    { key: "perusahaan", label: "Perusahaan/Instansi", render: (_v, row) => row.perusahaan?.company ?? "–" },
    { key: "metode", label: "Metode" },
    { key: "status", label: "Status" },
  ];

  return (
    <AppLayout breadcrumbs={[{ label: "Input Data", href }, { label: "Pindah Jadwal Peserta" }]}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Pindah Jadwal Peserta</h1>
          <p className="text-sm text-zinc-600">Pilih satu atau beberapa peserta tentatif untuk dipindahkan ke jadwal berikutnya dengan kode pelatihan yang sama.</p>
          {m.data && <p className="mt-2 text-sm font-medium">{m.data.asal.judulLengkap} ({m.data.asal.kodePelatihan})</p>}
        </div>
        <Link href={href} className="text-sm font-medium text-emerald-700 hover:underline">Kembali ke Input</Link>
      </div>
      {m.error && (
        <div role="alert" className="mb-4 flex gap-3 text-sm text-red-700">
          <p>{m.error}</p>
          <button type="button" onClick={m.reload} className="font-medium underline">Coba lagi</button>
        </div>
      )}
      {m.data?.pesan && <p role="status" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{m.data.pesan}</p>}
      {m.data?.tujuan && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-semibold">Jadwal tujuan: {m.data.tujuan.noJadwal} — {tanggalPindah(m.data.tujuan.tglMulai)}</p>
        <p>{m.data.tujuan.judulLengkap} ({m.data.tujuan.kodePelatihan})</p>
        <p>{m.data.tujuan.metode} · {m.data.tujuan.kota}</p>
      </div>}
      <DataTable
        columns={columns}
        data={m.rows}
        totalData={m.total}
        currentPage={m.currentPage}
        totalPages={m.totalPages}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onPageChange={m.setPage}
        searchValue={m.search}
        onSearchChange={m.changeSearch}
        searchPlaceholder="Cari peserta atau perusahaan..."
        isLoading={m.loading}
        emptyMessage={m.error ? "Data gagal dimuat." : "Tidak ada peserta tentatif yang sesuai."}
        actionSlot={<Can modul="input" aksi="update">
          <button type="button" disabled={!m.data?.tujuan || !m.selected.length || m.loading || m.saving}
            onClick={() => m.setOpen(true)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
            Pindahkan Peserta Terpilih ({m.selected.length})
          </button>
        </Can>}
      />
      <PindahPesertaDialog open={m.open} rencana={m.data} pesertaIds={m.selected} semua={false}
        loading={m.loading} saving={m.saving} error={m.saveError} perluMuatUlang={m.perluMuatUlang}
        onClose={() => m.setOpen(false)} onConfirm={m.confirm} onReload={m.reload} />
    </AppLayout>
  );
}

export default function PindahPesertaContainer() {
  const { id } = useParams<{ id: string }>();
  return <PindahPesertaJadwal key={id} noJadwal={id} />;
}

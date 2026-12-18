"use client";

import { useTablePageSize } from "@/hooks/use-table-page-size";
import AppLayout from "@/components/app-layout";
import PerusahaanLink from "@/components/base/perusahaan-link";
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import { SelectInput } from "@/components/base/form-field";
import type { AkunPerusahaan } from "./data";
import { AKUN, BATAS_HARI, JENIS_INSTANSI, KATEGORI_AKUN, useAkunPerusahaanManage } from "./manage";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

const JUDUL = "Akun Perusahaan (BDO)";

/**
 * Pemilik ditampilkan namanya. Kalau tidak ada pemilik, statusnya (MA, MU,
 * AM) ditampilkan redup supaya tidak terbaca sebagai nama orang.
 */
function Pemilik({ nama, status }: { nama: string | null; status: string | null }) {
  const tampil = usePrefixPegawai();
  // nama berisi satu atau beberapa pemilik dipisah koma; tampilkan prefixnya.
  if (nama) return <span className="font-semibold text-zinc-800" title={nama}>{nama.split(",").map((n) => tampil(n.trim())).join(", ")}</span>;
  if (status && status !== "-") {
    return (
      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-500" title="Status akun, belum ada pemilik">
        {status}
      </span>
    );
  }
  return <span className="text-zinc-400">–</span>;
}

const columnsAkun = KATEGORI_AKUN.flatMap((kategori): ColumnDef<AkunPerusahaan>[] => {
  const { pemilik, status, kontak, jumlah } = AKUN[kategori];
  return [
    {
      key: pemilik,
      label: `ACC ${kategori}`,
      className: "text-center whitespace-normal",
      render: (_value, row) => <Pemilik nama={row[pemilik]} status={row[status]} />,
    },
    { key: kontak, label: `Kontak Terakhir ${kategori}`, className: "text-center" },
    {
      key: jumlah,
      label: `Hari ${kategori}`,
      className: "text-center",
      render: (_value, row) => {
        const hari = row[jumlah];
        if (hari === null) return "–";
        return <span className={hari > BATAS_HARI ? "font-semibold text-red-600" : undefined}>{hari}/{BATAS_HARI}</span>;
      },
    },
  ];
});

export default function AkunPerusahaanContainer() {
  const [pageSize, setPageSize] = useTablePageSize();
  const m = useAkunPerusahaanManage(pageSize);

  const kolom: ColumnDef<AkunPerusahaan>[] = [
    {
      key: "no",
      label: "No",
      sticky: "auto",
      render: (_value, _row, i) => (m.page - 1) * m.pageSize + i + 1,
    },
    { key: "noInduk", label: "No Induk", sticky: 100, className: "font-medium", render: (_value, row) => <PerusahaanLink {...row} label={row.noInduk} /> },
    { key: "perusahaan", label: "Perusahaan/Instansi", sticky: "clamp(180px, 22vw, 340px)", className: "font-semibold", render: (_value, row) => <PerusahaanLink {...row} label={row.perusahaan} /> },
    { key: "waktu", label: "Waktu", sticky: 96 },
    { key: "action", label: "Action", sticky: 96, className: "text-center" },
    // No sampai ACC ENV nempel di kiri; kolom akun lain scroll ke samping.
    { ...columnsAkun[0], sticky: 110 },
    ...columnsAkun.slice(1),
    {
      key: "hp",
      label: "HP",
      className: "text-center",
      render: (_value, row) => row.hp ? (
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
          {row.hp}
        </span>
      ) : "–",
    },
  ];
  // Semua kolom boleh turun baris supaya tabel muat tanpa scroll ke samping.
  const columns = kolom.map((col) => ({
    ...col,
    className: `${col.className ?? ""} whitespace-normal`,
    headerClassName: `${col.headerClassName ?? ""} whitespace-normal`,
  }));

  return (
    <AppLayout breadcrumbs={[{ label: "BDO" }, { label: JUDUL }]}>
      <div className="mb-4">
        <h1 className="text-lg font-semibold">{JUDUL}</h1>
        <p className="text-sm text-zinc-500">Diurutkan dari Hari terkecil (0) sampai terbesar pada kategori akun terpilih. Hari dihitung dari tanggal record bidang itu, dengan batas {BATAS_HARI} hari. Kembali ke 0 saat ada daily atau surat konfirmasi di perusahaan itu, pegawai baru memegang akun, data perusahaan diinput, atau pemegang mengubah data perusahaan.</p>
      </div>
      {m.optionsError && <p role="alert" className="mb-3 text-sm text-red-600">{m.optionsError}</p>}
      {m.error && <p role="alert" className="mb-3 text-sm text-red-600">{m.error}</p>}
      <DataTable
        fitScreen
        columns={columns}
        data={m.error ? [] : m.data}
        isLoading={m.loading}
        totalData={m.total}
        currentPage={m.page}
        totalPages={m.totalPages}
        pageSize={pageSize} onPageSizeChange={setPageSize}
        onPageChange={m.loading ? undefined : m.setPage}
        searchValue={m.search}
        onSearchChange={m.changeSearch}
        searchPlaceholder="Cari perusahaan atau no induk..."
        filterSlot={
          <div className="flex flex-wrap items-end gap-2">
            <SelectInput
              label="Jenis instansi"
              aria-label="Jenis instansi"
              opsi={JENIS_INSTANSI}
              value={m.jenisInstansi}
              onChange={(event) => m.pilihJenisInstansi(event.target.value)}
            />
            <SelectInput
              label="Kategori akun"
              aria-label="Kategori akun"
              opsi={KATEGORI_AKUN.map((value) => ({ value, label: value }))}
              value={m.filter.kategori}
              onChange={(event) => {
                const kategori = KATEGORI_AKUN.find((value) => value === event.target.value);
                if (kategori) m.pilihKategori(kategori);
              }}
            />
            <SelectInput
              label="Pemilik / status"
              aria-label="Pemilik atau status akun"
              opsi={[{ value: "", label: "Semua" }, ...m.opsi]}
              value={m.filter.akun}
              onChange={(event) => m.pilihAkun(event.target.value)}
            />
            {m.labelFilter && (
              <span role="status" className="self-center text-xs text-zinc-600">
                ACC {m.filter.kategori}: {m.labelFilter}
              </span>
            )}
          </div>
        }
      />
    </AppLayout>
  );
}

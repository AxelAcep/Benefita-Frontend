"use client";

/**
 * Rekap daily semua perusahaan, tab Database -> Daily (BUG-004).
 *
 * Gunanya: Marketing melihat perusahaan mana yang sudah di-follow-up dan
 * oleh siapa, supaya tidak menghubungi perusahaan yang sama dua kali.
 *
 * Baca saja. Tab ini dulu memakai komponen CRUD daily satu perusahaan
 * dengan nomor induk "daily", sehingga backend selalu menjawab 404 — untuk
 * admin sekalipun — dan kolomnya bahkan tidak memuat nama perusahaan.
 * Menambah dan mengubah daily tetap di halaman detail tiap perusahaan.
 */
import { DataTable, type ColumnDef } from "@/components/base/data-table";
import PerusahaanLink from "@/components/base/perusahaan-link";
import { useResource } from "@/hooks/use-resource";
import { apiList, type ListParams } from "@/lib/api/client";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

interface RekapDaily {
  id: string;
  createdAt: string;
  perusahaanId: string;
  /** Nama perusahaan yang tersalin di baris daily, cadangan bila relasinya hilang. */
  perusahaan: string | null;
  nama: string | null;
  kontak: string | null;
  kategori: string | null;
  keterangan: string | null;
  /** Nama mentah pelaksana dari data lama, dipakai bila pegawainya tidak terhubung. */
  followUp: string | null;
  pegawai: { id: string; nama: string } | null;
  tabPerusahaan: { noInduk: string; company: string | null; jenisInstansi: string } | null;
}

const service = {
  list: (params: ListParams) =>
    apiList<RekapDaily>("/api/database/daily-activity", params, "Gagal mengambil rekap daily."),
};
/** Daily pribadi: backend mengunci ke pegawai milik akun yang login. */
const servicePribadi = {
  list: (params: ListParams) =>
    apiList<RekapDaily>("/api/database/daily-activity/saya", params, "Gagal mengambil daily pribadi."),
};


const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export default function TabRekapDaily({ pribadi = false }: { pribadi?: boolean }) {
  const tampil = usePrefixPegawai();
  const m = useResource<RekapDaily, string>(pribadi ? servicePribadi : service, {
    limit: 200,
    filter: { tanggal: "" },
    pesanGagal: "Gagal mengambil rekap daily.",
  });

  const semuaKolom: ColumnDef<RekapDaily>[] = [
    {
      key: "createdAt",
      label: "Waktu",
      sticky: 130,
      render: (_v, row) => formatWaktu.format(new Date(row.createdAt)),
    },
    {
      key: "perusahaan",
      label: "Perusahaan/Instansi",
      // Waktu sampai Perusahaan nempel di kiri.
      sticky: "clamp(180px, 22vw, 340px)",
      className: "font-semibold leading-relaxed",
      render: (_v, row) => {
        const nama = row.tabPerusahaan?.company ?? row.perusahaan ?? row.perusahaanId;
        return row.tabPerusahaan ? (
          <PerusahaanLink
            noInduk={row.tabPerusahaan.noInduk}
            jenisInstansi={row.tabPerusahaan.jenisInstansi}
            label={nama}
          />
        ) : (
          nama
        );
      },
    },
    {
      key: "pelaksana",
      label: "Follow Up Oleh",
      render: (_v, row) => tampil(row.pegawai) || row.followUp || "-",
    },
    { key: "nama", label: "Kontak Dihubungi", render: (_v, row) => row.nama || "-" },
    { key: "kontak", label: "Via", render: (_v, row) => row.kontak || "-" },
    { key: "kategori", label: "Kategori", render: (_v, row) => row.kategori || "-" },
    {
      key: "keterangan",
      label: "Keterangan",
      className: "whitespace-normal min-w-[260px]",
      render: (_v, row) => row.keterangan || "-",
    },
  ];
  // Di daily pribadi pelaksananya selalu diri sendiri.
  const columns = pribadi ? semuaKolom.filter((col) => col.key !== "pelaksana") : semuaKolom;

  return (
    <>
      {m.error ? <p role="alert" className="mb-3 text-sm text-red-600">{m.error}</p> : null}
      <DataTable
        fitScreen
        columns={columns}
        data={m.data}
        isLoading={m.loading}
        totalData={m.total}
        currentPage={m.page}
        totalPages={m.totalPages}
        pageSize={m.limit}
        onPageSizeChange={m.setLimit}
        onPageChange={m.setPage}
        searchValue={m.search}
        onSearchChange={m.setSearch}
        searchPlaceholder={pribadi ? "Cari perusahaan, no induk, atau keterangan..." : "Cari perusahaan, no induk, atau nama pelaksana..."}
        filterSlot={
          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-600">
            Tanggal
            <input
              type="date"
              value={m.filter.tanggal ?? ""}
              onChange={(e) => m.setFilter("tanggal", e.target.value)}
              className="rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-normal outline-none focus:ring-2 ring-emerald-500/20"
            />
          </label>
        }
      />
    </>
  );
}

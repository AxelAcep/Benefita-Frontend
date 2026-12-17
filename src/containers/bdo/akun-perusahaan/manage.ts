"use client";

import { useEffect, useState } from "react";
import { useAkunPerusahaan } from "@/hooks/use-bdo-laporan";
import { getAkunOpsi } from "@/lib/services/bdo-laporan.service";
import type { AkunOpsi } from "@/lib/types/bdo-laporan";

export const AKUN = {
  ENV: { pemilik: "accEnv", status: "statusEnv", kontak: "diKontakTerakhirEnv", jumlah: "enviro", label: "Enviro" },
  CSR: { pemilik: "accCsr", status: "statusCsr", kontak: "diKontakTerakhirCsr", jumlah: "csr", label: "CSR" },
  TSM: { pemilik: "accTsm", status: "statusTsm", kontak: "diKontakTerakhirTsm", jumlah: "tsm", label: "TSM" },
  EPM: { pemilik: "accEpm", status: "statusEpm", kontak: "diKontakTerakhirEpm", jumlah: "epm", label: "EPM" },
} as const;

/** Sama dengan ATURAN_HARI di backend, src/lib/hak-akses-basi.js. */
export const BATAS_HARI = 190;

type Kategori = keyof typeof AKUN;

export const JENIS_INSTANSI = [
  { value: "", label: "Semua" },
  { value: "PERUSAHAAN", label: "Perusahaan" },
  { value: "RUMAH_SAKIT", label: "Rumah Sakit" },
  { value: "PEMDA", label: "PEMDA" },
  { value: "INSTANSI_DAERAH", label: "Instansi Daerah" },
  { value: "SEKOLAH", label: "Sekolah" },
];
export const KATEGORI_AKUN = Object.keys(AKUN) as Kategori[];

interface Filter {
  kategori: Kategori;
  /** "pegawai:<id>", "status:<MA|MU|AM|->", atau "" untuk semua. */
  akun: string;
}

const FILTER_AWAL: Filter = { kategori: "ENV", akun: "" };

/**
 * Pilihan kategori dan pemilik langsung berlaku, tanpa tombol Terapkan.
 *
 * Dulu keduanya hanya mengubah draft, dan tabel serta labelnya baru berubah
 * setelah Terapkan ditekan. Pengguna memilih TSM, tidak ada yang terjadi,
 * labelnya tetap menunjukkan kategori lama — terasa terjebak di "akun
 * Enviro" (BUG-007) dan label tidak mengikuti akun yang dipilih (BUG-008).
 */
export function useAkunPerusahaanManage(pageSize: number) {
  const [filter, setFilter] = useState(FILTER_AWAL);
  const [search, setSearch] = useState("");
  const [jenisInstansi, setJenisInstansi] = useState("");
  const [page, setPage] = useState(1);

  const [opsi, setOpsi] = useState<AkunOpsi[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  useEffect(() => {
    let batal = false;
    setOpsi([]);
    setOptionsError(null);
    getAkunOpsi(filter.kategori).then((data) => { if (!batal) setOpsi(data); })
      .catch((err: unknown) => { if (!batal) setOptionsError(err instanceof Error ? err.message : "Gagal mengambil pilihan akun."); });
    return () => { batal = true; };
  }, [filter.kategori]);
  const result = useAkunPerusahaan(page, pageSize, search, filter.kategori, filter.akun, jenisInstansi);

  return {
    filter,
    opsi,
    /** Label filter yang sedang berlaku, untuk keterangan di atas tabel. */
    labelFilter: opsi.find((o) => o.value === filter.akun)?.label ?? null,
    pilihKategori(kategori: Kategori) {
      // Pemilik dikosongkan: pemilik ENV belum tentu memegang TSM.
      setFilter({ kategori, akun: "" });
      setPage(1);
    },
    pilihAkun(akun: string) {
      setFilter((prev) => ({ ...prev, akun }));
      setPage(1);
    },
    jenisInstansi,
    pilihJenisInstansi(value: string) {
      setJenisInstansi(value);
      setPage(1);
    },
    search,
    changeSearch(value: string) {
      setSearch(value);
      setPage(1);
    },
    page,
    setPage,
    pageSize,
    data: result.data, total: result.pagination.total, totalPages: result.pagination.totalPages,
    loading: result.loading, error: result.error, optionsError,
  };
}

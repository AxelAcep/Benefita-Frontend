"use client";

import { useEffect, useState } from "react";
import { apiGetResponse } from "@/lib/api/client";

type Item = { id: string; nama: string; prefix: string | null };

// Satu kali ambil per sesi halaman, dipakai bersama semua komponen.
let cache: { byId: Map<string, string>; byNama: Map<string, string> } | null = null;
let muat: Promise<void> | null = null;

function ambil() {
  muat ??= apiGetResponse<{ data: Item[] }>("/api/pegawai/prefix", undefined, "Gagal mengambil prefix pegawai.")
    .then(({ data }) => {
      const byId = new Map<string, string>();
      const byNama = new Map<string, string>();
      for (const p of data) {
        if (!p.prefix) continue;
        byId.set(p.id, p.prefix);
        byNama.set(p.nama.trim().toLowerCase(), p.prefix);
      }
      cache = { byId, byNama };
    })
    .catch(() => {
      muat = null; // gagal: tampilkan nama apa adanya, coba lagi di render berikutnya
    });
  return muat;
}

/**
 * Untuk isi tabel/komponen: tampilkan prefix pegawai (SL, EE, ...) bila ada,
 * selain itu nama aslinya. Header, profil, dan form edit karyawan tetap pakai
 * nama lengkap — jangan pakai hook ini di sana.
 *
 *   const tampil = usePrefixPegawai();
 *   tampil(row.pegawai)        // objek { nama, id }
 *   tampil(row.picNama)        // atau nama saja
 */
export function usePrefixPegawai() {
  const [, setSiap] = useState(cache !== null);
  useEffect(() => {
    if (!cache) ambil().then(() => setSiap(true));
  }, []);

  // Terima nama (string) atau objek pegawai { nama, id }.
  return (orang?: string | { nama?: string | null; id?: string | null } | null, idPegawai?: string | null): string => {
    const nama = typeof orang === "string" ? orang : orang?.nama;
    const id = typeof orang === "string" || !orang ? idPegawai : orang.id ?? idPegawai;
    if (!nama && !id) return "";
    const prefix = (id && cache?.byId.get(id)) || (nama && cache?.byNama.get(nama.trim().toLowerCase()));
    return prefix || nama || "";
  };
}

"use client";

import { useState } from "react";
import { Printer, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/services/login.service";
import { unduhBlob } from "@/lib/unduh";

/** Dua cetakan per jadwal; PDF-nya dibuat backend, sama seperti surat konfirmasi. */
const CETAKAN = {
  "data-peserta": { label: "Cetak Data Peserta", fallback: "Data_Peserta.pdf" },
  absensi: { label: "Cetak Absensi", fallback: "Absensi.pdf" },
} as const;

type Jenis = keyof typeof CETAKAN;

function TombolCetak({ noJadwal, jenis }: { noJadwal: string; jenis: Jenis }) {
  const [loading, setLoading] = useState(false);
  const { label, fallback } = CETAKAN[jenis];

  async function cetak() {
    setLoading(true);
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/api/input/jadwal/${encodeURIComponent(noJadwal)}/${jenis}`,
      );
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || `Gagal membuat ${label.toLowerCase()}.`);
      const nama = decodeURIComponent(
        /filename\*=UTF-8''([^;]+)/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? fallback,
      );
      unduhBlob(await res.blob(), nama);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `Gagal membuat ${label.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={cetak}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Printer className="h-3.5 w-3.5" aria-hidden="true" />}
      {label}
    </button>
  );
}

export function CetakJadwal({ noJadwal }: { noJadwal: string }) {
  return (
    <>
      <TombolCetak noJadwal={noJadwal} jenis="data-peserta" />
      <TombolCetak noJadwal={noJadwal} jenis="absensi" />
    </>
  );
}

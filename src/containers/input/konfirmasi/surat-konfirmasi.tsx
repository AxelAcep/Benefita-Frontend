"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/services/login.service";
import { unduhBlob } from "@/lib/unduh";

/** Tombol unduh Surat Konfirmasi (PDF dibuat backend). Tampilkan hanya bila konfirmasi sudah tersimpan. */
export function UnduhSuratKonfirmasi({ konfirmasiId }: { konfirmasiId: number }) {
  const [loading, setLoading] = useState(false);

  async function unduh() {
    setLoading(true);
    try {
      const res = await fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/api/konfirmasi/${konfirmasiId}/surat`);
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "Gagal membuat surat konfirmasi.");
      const nama = decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "Surat_Konfirmasi.pdf");
      unduhBlob(await res.blob(), nama);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal membuat surat konfirmasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={unduh}
      disabled={loading}
      className="flex items-center gap-1.5 rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      Download Surat Konfirmasi
    </button>
  );
}

"use client";

import { useState } from "react";
import BaseModal from "@/components/base/base-modal";
import { lepasHakAksesSaya } from "@/lib/services/perusahaan.service";

/** Lepas hak akses milik sendiri. Langsung berlaku, tanpa persetujuan admin. */
export default function ModalLepasAkses({ perusahaanId, aksesSaya, onClose, onSuccess }: {
  perusahaanId: string;
  aksesSaya: string[];
  onClose: () => void;
  onSuccess: (jenis: string) => void;
}) {
  const [jenis, setJenis] = useState(aksesSaya[0] ?? "");
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function lepas() {
    setMenyimpan(true);
    setError(null);
    try {
      await lepasHakAksesSaya(perusahaanId, jenis);
      onSuccess(jenis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal melepas hak akses.");
      setMenyimpan(false);
    }
  }

  return (
    <BaseModal
      open
      onClose={onClose}
      kunci={menyimpan}
      ukuran="sm"
      judul="Lepas Hak Akses"
      deskripsi="Langsung berlaku tanpa persetujuan admin."
      footer={
        <>
          <button type="button" onClick={onClose} disabled={menyimpan}
            className="px-4 py-2 text-xs font-medium text-zinc-600 border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-40 transition-colors">
            Batal
          </button>
          <button type="button" onClick={lepas} disabled={menyimpan || !jenis}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-40 transition-colors">
            {menyimpan ? "Melepas..." : `Lepas Akses ${jenis}`}
          </button>
        </>
      }
    >
      <p className="mb-3 text-xs text-zinc-600">
        Pilih akses yang ingin dilepas. Setelah dilepas, Anda tidak lagi tercatat sebagai pemegang akun ini.
        Untuk memegangnya lagi, ajukan Request Posisi.
      </p>
      <div className="flex flex-wrap gap-2">
        {aksesSaya.map((j) => (
          <label key={j}
            className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              jenis === j ? "border-red-300 bg-red-50 text-red-700" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}>
            <input type="radio" name="jenis-lepas" value={j} checked={jenis === j} onChange={() => setJenis(j)} className="sr-only" />
            {j}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}
    </BaseModal>
  );
}

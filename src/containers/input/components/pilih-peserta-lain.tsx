"use client";

import { useEffect, useState } from "react";
import { getPesertaTraining } from "@/lib/services/input.service";
import type { PesertaTrainingListItem } from "@/lib/types/input-peserta";

/**
 * "Sertakan peserta lain": perusahaan yang mau konfirmasi atau bayar sekali
 * untuk beberapa peserta. Menampilkan peserta lain di pelatihan yang sama;
 * yang dicentang ikut berubah statusnya dan berbagi satu nomor dan berkas.
 * Peserta seperusahaan dengan peserta utama tampil lebih dulu.
 */
export function PilihPesertaLain({
  noJadwal,
  utamaId,
  value,
  onChange,
  alasanTerkunci,
  disabled,
}: {
  noJadwal: string;
  utamaId: number;
  value: number[];
  /** `nama`: peserta utama lalu yang dipilih, untuk mengisi nama di dokumen. */
  onChange: (ids: number[], nama: string[]) => void;
  /** Alasan peserta tidak bisa dipilih (mis. sudah punya invoice sendiri); null = boleh. */
  alasanTerkunci: (p: PesertaTrainingListItem) => string | null;
  disabled?: boolean;
}) {
  const [buka, setBuka] = useState(value.length > 0);
  const [daftar, setDaftar] = useState<PesertaTrainingListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!buka || daftar) return;
    let batal = false;
    getPesertaTraining(noJadwal, { limit: 500 }).then(
      (r) => { if (!batal) setDaftar(r.data); },
      (e: unknown) => { if (!batal) setError(e instanceof Error ? e.message : "Gagal memuat peserta."); },
    );
    return () => { batal = true; };
  }, [buka, daftar, noJadwal]);

  const utama = daftar?.find((p) => p.id === utamaId);
  const lain = (daftar ?? [])
    .filter((p) => p.id !== utamaId)
    .sort((a, b) =>
      Number(b.perusahaan?.noInduk === utama?.perusahaan?.noInduk) - Number(a.perusahaan?.noInduk === utama?.perusahaan?.noInduk)
      || a.nama.localeCompare(b.nama));

  function ubah(id: number, pilih: boolean) {
    const ids = pilih ? [...value, id] : value.filter((v) => v !== id);
    const nama = (daftar ?? []).filter((p) => ids.includes(p.id)).map((p) => p.nama);
    onChange(ids, [utama?.nama ?? "", ...nama].filter(Boolean));
  }

  return (
    <fieldset disabled={disabled} className="rounded-xl border border-zinc-200 p-4">
      <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
        <input
          type="checkbox"
          checked={buka}
          onChange={(e) => {
            setBuka(e.target.checked);
            if (!e.target.checked) onChange([], utama ? [utama.nama] : []);
          }}
        />
        Sertakan peserta lain
        {value.length > 0 && <span className="font-normal text-emerald-700">({value.length} dipilih)</span>}
      </label>
      {buka && (
        <div className="mt-3">
          <p className="mb-2 text-xs text-zinc-500">
            Peserta yang dicentang ikut berubah statusnya dan memakai nomor serta berkas yang sama.
          </p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {!daftar && !error && <p role="status" className="text-sm text-zinc-500">Memuat peserta...</p>}
          {daftar && lain.length === 0 && <p className="text-sm text-zinc-500">Tidak ada peserta lain di pelatihan ini.</p>}
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {lain.map((p) => {
              const terkunci = value.includes(p.id) ? null : alasanTerkunci(p);
              return (
                <li key={p.id}>
                  <label className={`flex items-start gap-2 rounded px-2 py-1 text-sm ${terkunci ? "text-zinc-400" : "hover:bg-zinc-50"}`}>
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={value.includes(p.id)}
                      disabled={Boolean(terkunci)}
                      onChange={(e) => ubah(p.id, e.target.checked)}
                    />
                    <span>
                      <span className="font-medium">{p.nama}</span>
                      <span className="text-zinc-500"> — {p.perusahaan?.company || "–"}</span>
                      {p.status && <span className="text-zinc-500"> · {p.status}</span>}
                      {terkunci && <span className="block text-xs">{terkunci}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </fieldset>
  );
}

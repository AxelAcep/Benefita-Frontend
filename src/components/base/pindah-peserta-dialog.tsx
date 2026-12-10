"use client";

import { BaseModal } from "./base-modal";
import type { RencanaPindah } from "@/lib/types/pindah-peserta";

export const tanggalPindah = (value: string) => new Date(value).toLocaleDateString("id-ID", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
});

export function PindahPesertaDialog({ open, rencana, pesertaIds, semua, loading, saving, error, perluMuatUlang, onClose, onConfirm, onReload }: {
  open: boolean;
  rencana: RencanaPindah | null;
  pesertaIds: number[];
  semua: boolean;
  loading: boolean;
  saving: boolean;
  error: string | null;
  perluMuatUlang: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onReload: () => void;
}) {
  const selected = new Set(pesertaIds);
  return (
    <BaseModal open={open} onClose={() => { if (!saving) onClose(); }} kunci={saving}
      judul={semua ? "Pindah Semua Peserta Tentatif" : "Konfirmasi Pindah Peserta"}
      footer={<>
        <button type="button" disabled={saving} onClick={onClose} className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">Batal</button>
        {error && <button type="button" disabled={saving} onClick={onReload} className="rounded-lg border px-4 py-2 text-sm">Muat ulang</button>}
        <button type="button" onClick={onConfirm} disabled={loading || saving || perluMuatUlang || !rencana?.tujuan || !pesertaIds.length}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? "Memindahkan..." : `Ya, Pindahkan ${pesertaIds.length} Peserta`}
        </button>
      </>}>
      {loading && <p role="status" className="text-sm text-zinc-600">Mencari jadwal berikutnya dan peserta tentatif...</p>}
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {rencana && <div className="space-y-3 text-sm">
        <p className="font-semibold">{rencana.asal.judulLengkap} ({rencana.asal.kodePelatihan})</p>
        <p>Dari jadwal <strong>{rencana.asal.noJadwal}</strong> — {tanggalPindah(rencana.asal.tglMulai)}</p>
        {rencana.pesan && <p role="status" className="rounded-lg bg-amber-50 p-3 text-amber-800">{rencana.pesan}</p>}
        {rencana.tujuan && <div className="rounded-lg bg-emerald-50 p-3 text-emerald-900">
          <p className="font-semibold">Tujuan: {rencana.tujuan.noJadwal} — {tanggalPindah(rencana.tujuan.tglMulai)}</p>
          <p>{rencana.tujuan.judulLengkap} ({rencana.tujuan.kodePelatihan})</p>
          <p>{rencana.tujuan.metode} · {rencana.tujuan.kota || "Kota belum ditentukan"}</p>
          {rencana.tujuan.lokasiDetail && <p>{rencana.tujuan.lokasiDetail}</p>}
        </div>}
        {!!pesertaIds.length && <>
          <p>{semua ? "Seluruh" : "Sebanyak"} <strong>{pesertaIds.length} peserta tentatif</strong> akan dipindahkan:</p>
          <ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5">
            {rencana.peserta.filter((p) => selected.has(p.id)).map((p) => <li key={p.id}>{p.nama}{p.perusahaan?.company ? ` — ${p.perusahaan.company}` : ""}</li>)}
          </ul>
        </>}
      </div>}
    </BaseModal>
  );
}

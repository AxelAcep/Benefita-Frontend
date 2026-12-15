"use client";

import React, { useState } from "react";
import { X, Save } from "lucide-react";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

type JenisAkses = "ENV" | "CSR" | "TSM" | "EPM";

interface ModalRequestPosisiProps {
  perusahaanId: string;
  isSaving?: boolean;
  /**
   * Bidang yang belum ada pemegangnya dan belum diajukan akun ini.
   * `langsung` = berstatus MA, hak aksesnya terpasang tanpa menunggu admin.
   */
  opsi: readonly { jenis: JenisAkses; status: string | null; langsung: boolean }[];
  /** Permohonan akun ini yang masih menunggu keputusan admin. */
  pending?: { id: string; jenisAkses: string; tanggal: string }[];
  onClose: () => void;
  onSubmit: (jenisAkses: JenisAkses) => void;
}

const tanggalId = (nilai: string) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(nilai));

// ─────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────

export default function ModalRequestPosisi({
  perusahaanId,
  isSaving = false,
  opsi,
  pending = [],
  onClose,
  onSubmit,
}: ModalRequestPosisiProps) {
  const [jenisAkses, setJenisAkses] = useState<JenisAkses | "">("");
  const terpilih = opsi.find((o) => o.jenis === jenisAkses) ?? null;

  const handleSubmit = () => {
    if (!jenisAkses) return;
    onSubmit(jenisAkses);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !isSaving) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 [&>*]:my-auto bg-black/40 backdrop-blur-sm px-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
        {/* ── Header ── */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-800">Request Posisi</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Perbarui informasi yang diperlukan
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="text-zinc-400 hover:text-zinc-600 transition-colors mt-0.5 disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border-t border-zinc-100 mx-6" />

        {/* ── Body ── */}
        <div className="px-6 py-5 space-y-4">
          {pending.length > 0 && (
            <div className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-amber-700">
                Menunggu persetujuan admin
              </p>
              <ul className="mt-1 space-y-0.5">
                {pending.map((p) => (
                  <li key={p.id} className="text-[11px] text-amber-700">
                    {p.jenisAkses} — diajukan {tanggalId(p.tanggal)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-600">Jenis</label>
            {opsi.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Tidak ada bidang yang bisa diajukan di perusahaan ini: semuanya
                sudah ada pemegangnya atau sudah Anda ajukan.
              </p>
            ) : (
              <select
                value={jenisAkses}
                onChange={(e) => setJenisAkses(e.target.value as JenisAkses)}
                disabled={isSaving}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition bg-white appearance-none disabled:opacity-50 disabled:bg-zinc-50"
              >
                <option value="">Pilih Jenis Akses</option>
                {opsi.map((o) => (
                  <option key={o.jenis} value={o.jenis}>
                    {o.jenis} — {o.langsung
                      ? "bisa langsung diambil"
                      : `${o.status ?? "-"}, perlu persetujuan admin`}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {terpilih && (
          <div className="px-6 -mt-2 pb-4">
            <p className="text-[11px] text-zinc-500">
              {terpilih.langsung
                ? `${terpilih.jenis} berstatus MA, jadi hak aksesnya langsung menjadi milik Anda setelah disimpan.`
                : `${terpilih.jenis} berstatus ${terpilih.status ?? "-"}, jadi permohonan menunggu persetujuan admin.`}
            </p>
          </div>
        )}

        {/* ── Footer ── */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-zinc-100">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-xs border border-zinc-200 rounded-lg text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !jenisAkses}
            className="flex items-center gap-1.5 px-4 py-2 text-xs bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg disabled:opacity-40 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

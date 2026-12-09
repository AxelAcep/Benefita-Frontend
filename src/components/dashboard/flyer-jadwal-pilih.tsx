"use client";

/**
 * Daftar centang jadwal untuk flyer. Belum dipakai: modal flyer saat ini
 * memakai semua jadwal Regular. Disimpan untuk bila nanti jadwal di flyer
 * perlu dipilih manual — pasang di FlyerJadwalModal dan oper `dipilih`.
 */
import type { FlyerJadwalItem } from "@/lib/services/dashboard.service";

const formatTanggal = (s: string) =>
  new Date(`${s}T00:00:00`).toLocaleDateString("id-ID", { day: "2-digit", month: "short" });

export default function FlyerJadwalPilih({ data, dipilih, onChange, jenisUtama }: {
  data: FlyerJadwalItem[];
  dipilih: Set<string>;
  onChange: (next: Set<string>) => void;
  /** Jenis yang tidak diberi label (mis. REG). */
  jenisUtama: string[];
}) {
  const semua = data.length > 0 && dipilih.size === data.length;
  const toggle = (noJadwal: string) => {
    const next = new Set(dipilih);
    if (next.has(noJadwal)) next.delete(noJadwal);
    else next.add(noJadwal);
    onChange(next);
  };

  return (
    <div className="min-w-0">
      <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-600">
        <input type="checkbox" checked={semua} className="accent-emerald-600"
          onChange={() => onChange(semua ? new Set() : new Set(data.map((j) => j.noJadwal)))} />
        Pilih semua ({data.length})
      </label>
      <ul className="max-h-[60vh] divide-y divide-zinc-100 overflow-y-auto rounded-xl border border-zinc-200">
        {data.length === 0 && <li className="px-3 py-6 text-center text-xs text-zinc-400">Tidak ada jadwal pada periode ini.</li>}
        {data.map((j) => (
          <li key={j.noJadwal}>
            <label className="flex cursor-pointer items-start gap-2.5 px-3 py-2 hover:bg-zinc-50">
              <input type="checkbox" checked={dipilih.has(j.noJadwal)} onChange={() => toggle(j.noJadwal)}
                className="mt-0.5 accent-emerald-600" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-zinc-700">{j.judul}</span>
                <span className="block text-[11px] text-zinc-400">
                  {j.kode} · {formatTanggal(j.tglMulai)}{j.tglSelesai && j.tglSelesai !== j.tglMulai ? ` – ${formatTanggal(j.tglSelesai)}` : ""} · {j.metode} · {j.kota}
                  {!jenisUtama.includes(j.jenis) && <span className="ml-1.5 rounded bg-zinc-100 px-1 text-zinc-500">{j.jenis}</span>}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

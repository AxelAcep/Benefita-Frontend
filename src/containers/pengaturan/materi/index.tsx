"use client";

import { CalendarRange, FileUp, Image as ImageIcon, Trash2 } from "lucide-react";
import { useMateriManage } from "./manage";

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const labelCls = "block text-[11px] font-semibold text-zinc-500 mb-1";
const inputCls =
  "w-full px-3 py-2 text-xs text-zinc-700 border border-zinc-200 rounded-lg outline-none focus:border-emerald-300 bg-white";

function ukuranSingkat(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function MateriContainer() {
  const m = useMateriManage();
  const tahunIni = new Date().getFullYear();
  const pilihanTahun = [tahunIni - 1, tahunIni, tahunIni + 1, tahunIni + 2];

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Formulir unggah */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100 flex items-center gap-2">
          <FileUp className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-800 text-sm">
            Unggah Jadwal Tahunan / Flyer Bulanan
          </span>
        </div>

        <div className="p-5 grid gap-3 sm:grid-cols-4">
          <div>
            <label className={labelCls}>Jenis</label>
            <select
              value={m.jenis}
              onChange={(e) =>
                m.pilihJenis(e.target.value as "jadwal-tahunan" | "flyer")
              }
              className={inputCls}
            >
              <option value="jadwal-tahunan">Jadwal Tahunan</option>
              <option value="flyer">Flyer Bulanan</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Tahun</label>
            <select
              value={m.tahun}
              onChange={(e) => m.setTahun(Number(e.target.value))}
              className={inputCls}
            >
              {pilihanTahun.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Bulan</label>
            <select
              value={m.bulan}
              onChange={(e) => m.setBulan(Number(e.target.value))}
              disabled={m.jenis !== "flyer"}
              className={`${inputCls} disabled:bg-zinc-50 disabled:text-zinc-300`}
            >
              {BULAN.map((b, i) => (
                <option key={b} value={i + 1}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Berkas</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => m.setFile(e.target.files?.[0] ?? null)}
              className="w-full text-[11px] text-zinc-500 file:mr-2 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-600"
            />
          </div>

          <div className="sm:col-span-4 flex items-center justify-between gap-3">
            <p className="text-[11px] text-zinc-400">
              Satu berkas per periode. Mengunggah ulang periode yang sama akan
              menimpa berkas sebelumnya.
            </p>
            <button
              onClick={m.simpan}
              disabled={m.mengunggah || !m.file}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
            >
              {m.mengunggah ? "Mengunggah..." : "Unggah"}
            </button>
          </div>
        </div>
      </div>

      {/* Daftar berkas */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100 flex items-center gap-2">
          <CalendarRange className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-800 text-sm">Berkas Tersimpan</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-zinc-50">
              <tr className="border-b border-zinc-100">
                {["Jenis", "Periode", "Berkas", "Ukuran", "Diunggah", ""].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-[10px] font-semibold text-zinc-400 text-left"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-400">
                    Memuat data...
                  </td>
                </tr>
              ) : m.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-400">
                    Belum ada berkas yang diunggah.
                  </td>
                </tr>
              ) : (
                m.data.map((row) => (
                  <tr key={row.nama} className="border-b border-zinc-50 hover:bg-zinc-50/40">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          row.jenis === "jadwal-tahunan"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-violet-50 text-violet-700"
                        }`}
                      >
                        <ImageIcon className="w-3 h-3" />
                        {row.jenis === "jadwal-tahunan" ? "Jadwal Tahunan" : "Flyer"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {row.bulan ? `${BULAN[row.bulan - 1]} ${row.tahun}` : row.tahun}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`${process.env.NEXT_PUBLIC_API_URL ?? ""}${row.url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-emerald-600 hover:underline"
                      >
                        {row.nama}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-zinc-500 tabular-nums">
                      {ukuranSingkat(row.ukuran)}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {new Date(row.diunggah).toLocaleDateString("id-ID", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => m.hapus(row.nama)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Hapus berkas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

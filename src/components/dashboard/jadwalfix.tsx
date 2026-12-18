"use client";

import { Icons } from "@/assets";
import { useState } from "react";
import { useJadwalFix } from "@/hooks/use-dashboard";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/services/login.service";
import { unduhBlob } from "@/lib/unduh";
import FlyerJadwalModal from "./flyer-jadwal-modal";

/**
 * Template jadwal tahunan yang diunggah admin (Pengaturan → Jadwal & Flyer),
 * dengan WA dan nama pengunduh di blok kontaknya. Belum ada template:
 * pakai halaman /jadwal-tahunan seperti sebelumnya.
 */
function UnduhJadwalTahunan() {
  const [loading, setLoading] = useState(false);
  async function unduh() {
    setLoading(true);
    try {
      const res = await fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/api/materi/jadwal-tahunan/unduh`);
      if (res.status === 404) {
        window.open("/jadwal-tahunan", "_blank", "noopener");
        return;
      }
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "Gagal mengunduh jadwal tahunan.");
      const blob = await res.blob();
      unduhBlob(blob, blob.type === "application/pdf" ? "Jadwal Training PT Benefita Indonesia.pdf" : "Jadwal Training PT Benefita Indonesia");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mengunduh jadwal tahunan.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <button
      type="button"
      onClick={unduh}
      disabled={loading}
      className="mr-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-emerald-500 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Jadwal Tahunan
    </button>
  );
}

type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

const dates = Array.from({ length: 31 }, (_, i) => i + 1);

export default function JadwalFix() {
  const now = new Date();
  const currentMonth = now.toLocaleString("id-ID", { month: "long", timeZone: "Asia/Jakarta" });
  const today = Number(now.toLocaleString("id-ID", { day: "numeric", timeZone: "Asia/Jakarta" }));
  const [activeQ, setActiveQ] = useState<Quarter>("Q1");
  const { data: monthData, loading } = useJadwalFix(activeQ);
  const [flyerOpen, setFlyerOpen] = useState(false);

  return (
    <div className="mx-4 mb-4 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <span className="text-base">
            <img src={Icons.Jadwal.src} className="w-5 h-auto" />
          </span>
          <span className="font-bold text-zinc-800 text-sm">Jadwal FIX</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFlyerOpen(true)}
            className="mr-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download Flyer Jadwal Training
          </button>
          <UnduhJadwalTahunan />
          {/* ponytail: file statis di public/, ganti file-nya saat company profile diperbarui. */}
          <a
            href="/company-profile/Company Profile Benefita.pdf"
            download
            className="mr-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-emerald-500 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap no-underline"
          >
            <Download className="w-3.5 h-3.5" />
            Company Profile
          </a>
          {(["Q1", "Q2", "Q3", "Q4"] as Quarter[]).map((q) => (
            <button
              key={q}
              onClick={() => setActiveQ(q)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                activeQ === q
                  ? "bg-emerald-100 text-emerald-600"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <FlyerJadwalModal open={flyerOpen} onClose={() => setFlyerOpen(false)} />

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-100">
              <th className="text-left px-4 py-2 text-zinc-500 font-medium w-20">
                Bulan
              </th>
              <th colSpan={dates.length} className="text-center py-2 text-zinc-700 font-medium border-l border-zinc-100">
                Tanggal mulai pelatihan
              </th>
              <th className="text-center px-3 py-2 text-zinc-500 font-medium text-[10px] leading-tight border-l border-zinc-100 w-20">
                Total FIX
                <br />
                per bulan
              </th>
            </tr>
            <tr className="border-b border-zinc-100">
              <th />
              {dates.map(date => (
                <th key={date} className="text-center py-1.5 px-1 font-medium text-[10px] border-l border-zinc-100 text-zinc-400">
                  {String(date).padStart(2, "0")}
                </th>
              ))}
              <th className="border-l border-zinc-100" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={33}
                  className="text-center py-8 text-zinc-400 text-xs"
                >
                  Memuat data...
                </td>
              </tr>
            ) : monthData.length === 0 ? (
              <tr>
                <td
                  colSpan={33}
                  className="text-center py-8 text-zinc-400 text-xs"
                >
                  Tidak ada data
                </td>
              </tr>
            ) : (
              monthData.map((row) => (
                <tr
                  key={row.bulan}
                  className="border-b border-zinc-50 hover:bg-zinc-50 transition-colors"
                >
                  <td className="px-4 py-3 text-zinc-700 font-medium">
                    {row.bulan}
                  </td>
                  {row.values.map((v, i) => {
                    const isToday = row.bulan === currentMonth && i + 1 === today;
                    return (
                      <td
                        key={i}
                        className={`text-center py-3 px-1 border-l border-zinc-100 ${v === null ? "bg-zinc-100" : ""} ${
                          isToday
                            ? "bg-emerald-50 font-bold text-emerald-600"
                            : "text-zinc-600"
                        }`}
                      >
                        {v === null ? "" : v === 0 ? "" : v}
                      </td>
                    );
                  })}
                  <td className="text-center py-3 px-3 font-bold text-emerald-500 border-l border-zinc-100">
                    {row.totalFix}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

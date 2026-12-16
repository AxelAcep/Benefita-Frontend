"use client";
import { useEffect, useState } from "react";
import {
  getPesertaBulanan,
  type AERow,
  type PesertaBulananItem,
} from "@/lib/services/dashboard.service";

interface StatCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  progress?: number;
  progressLabel?: string;
  progressValue?: string;
}

function StatCard({ title, icon, children, progress, progressLabel, progressValue }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm px-4 py-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs text-zinc-400 leading-snug pr-2">{title}</span>
        <span className="text-emerald-400 shrink-0">{icon}</span>
      </div>
      <div>{children}</div>
      {progress !== undefined && (
        <div>
          <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-zinc-400">{progressLabel}</span>
            <span className="text-[10px] font-semibold text-zinc-500">{progressValue}</span>
          </div>
        </div>
      )}
    </div>
  );
}

const persen = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** Perubahan vs bulan lalu; null kalau bulan lalu 0 (persen tak terdefinisi). */
export function selisihPersen(kini: number, lalu: number): number | null {
  if (!lalu) return null;
  return Math.round(((kini - lalu) / lalu) * 100);
}

function Selisih({ kini, lalu }: { kini: number; lalu: number }) {
  const d = selisihPersen(kini, lalu);
  if (d === null)
    return <p className="text-[10px] text-zinc-400 mt-0.5">bulan lalu {lalu}</p>;
  return (
    <p className={`text-[10px] font-medium mt-0.5 ${d >= 0 ? "text-emerald-500" : "text-red-400"}`}>
      {d >= 0 ? "+" : ""}
      {d}% vs bulan lalu {d >= 0 ? "↗" : "↘"}
    </p>
  );
}

/** Peserta Fix/Ten bulan ini dan bulan lalu (jadwal publik), WIB. */
function usePesertaDuaBulan() {
  const [hasil, setHasil] = useState<{ kini: PesertaBulananItem; lalu: PesertaBulananItem } | "gagal" | null>(null);
  useEffect(() => {
    const wib = new Date(Date.now() + 7 * 3600_000);
    const tahun = wib.getUTCFullYear();
    const bulan = wib.getUTCMonth(); // 0-based
    Promise.all([
      getPesertaBulanan(tahun),
      bulan === 0 ? getPesertaBulanan(tahun - 1) : null,
    ])
      .then(([ini, lalu]) =>
        setHasil({
          kini: ini.data[bulan],
          lalu: bulan === 0 ? lalu!.data[11] : ini.data[bulan - 1],
        }),
      )
      .catch(() => setHasil("gagal"));
  }, []);
  return hasil;
}

export default function MarketingStatCards({
  ae,
  targetHarian,
}: {
  ae: AERow[];
  targetHarian: number;
}) {
  const kunjungan = ae.reduce((n, r) => n + r.hariIni, 0);
  const targetTim = targetHarian * ae.length;
  const onTrack = ae.filter((r) => r.hariIni >= targetHarian).length;
  const pb = usePesertaDuaBulan();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 px-4 pt-4">

      {/* Daily hari ini vs target tim */}
      <StatCard
        title="Daily Hari Ini (vs Target)"
        icon={<span className="text-lg">🏢</span>}
        progress={Math.min(100, persen(kunjungan, targetTim))}
        progressLabel={`Target ${targetHarian} daily/AE`}
        progressValue={`${persen(kunjungan, targetTim)}%`}
      >
        <p className="text-2xl font-bold text-zinc-800">
          {kunjungan} <span className="text-sm font-normal text-zinc-400">/ {targetTim} Daily</span>
        </p>
      </StatCard>

      {/* AE On-Track */}
      <StatCard
        title={`AE On-Track Hari Ini (≥ ${targetHarian} Daily)`}
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        }
        progress={persen(onTrack, ae.length)}
        progressLabel="Kinerja Tim"
        progressValue={`${persen(onTrack, ae.length)}%`}
      >
        <p className="text-2xl font-bold text-zinc-800">
          {onTrack} <span className="text-sm font-normal text-zinc-400">/ {ae.length} AE</span>
        </p>
      </StatCard>

      {/* Peserta bulan ini vs bulan lalu */}
      <StatCard
        title="Peserta Bulan Ini (Jadwal Publik)"
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        }
      >
        {pb === "gagal" ? (
          <p className="text-xs text-red-500">Gagal memuat peserta.</p>
        ) : pb ? (
          <div className="flex items-end gap-6">
            <div>
              <p className="text-2xl font-bold text-zinc-800">{pb.kini.fix} <span className="text-sm font-normal text-zinc-500">FIX</span></p>
              <Selisih kini={pb.kini.fix} lalu={pb.lalu.fix} />
            </div>
            <div>
              <p className="text-2xl font-bold text-zinc-800">{pb.kini.tentatif} <span className="text-sm font-normal text-zinc-500">TEN</span></p>
              <Selisih kini={pb.kini.tentatif} lalu={pb.lalu.tentatif} />
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">Memuat...</p>
        )}
      </StatCard>

    </div>
  );
}

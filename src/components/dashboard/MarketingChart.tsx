"use client";
import { useEffect, useState } from "react";
import FIXvsTENChart from "./FIXvsTENChart";
import TrenAktivitasChart from "./TrenAktivitasChart";
import IndividuKaryawanCard from "./IndividuKaryawanCard";
import MarketingStatCards from "./MarketingStatCards";
import {
  getMarketingActivityLengkap,
  type MarketingActivityResponse,
} from "@/lib/services/dashboard.service";

export default function MarketingChart() {
  const [res, setRes] = useState<MarketingActivityResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMarketingActivityLengkap()
      .then(setRes)
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat data"));
  }, []);

  if (error)
    return <p className="mx-4 mt-4 text-xs text-red-500">{error}</p>;

  return (
    <>
      <MarketingStatCards ae={res?.data ?? []} targetHarian={res?.targetHarian ?? 0} />

      <div className="px-4 py-4 space-y-4">
        {/* Row 1: 2 chart — stack di mobile, berdampingan di sm+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FIXvsTENChart />
          <TrenAktivitasChart tren={res?.tren ?? []} />
        </div>

        {/* Row 2: Card individu scrollable horizontal */}
        <div>
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">
            Detail Aktivitas Individu Karyawan
          </p>
          {!res ? (
            <p className="text-xs text-zinc-400">Memuat data...</p>
          ) : (
            <div className="overflow-x-auto pb-3 -mx-4 px-4 scrollbar-custom">
              <div className="flex gap-4 w-max">
                {res.data.map((k) => (
                  <IndividuKaryawanCard key={k.name} data={k} targetHarian={res.targetHarian} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

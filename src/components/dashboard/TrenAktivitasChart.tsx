"use client";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
/** "2026-12-16" -> "16 Des". */
const labelTgl = (t: string) => `${t.slice(8, 10)} ${BULAN[Number(t.slice(5, 7)) - 1]}`;

export default function TrenAktivitasChart({
  tren,
}: {
  tren: { tanggal: string; val: number }[];
}) {
  const [range, setRange] = useState<"30" | "7">("30");
  const chartData = (range === "30" ? tren : tren.slice(-7)).map((d) => ({
    tgl: labelTgl(d.tanggal),
    val: d.val,
  }));

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
      <div className="flex items-start justify-between mb-1">
        <div>
          <p className="text-sm font-bold text-zinc-800">Tren Aktivitas Mingguan/Harian (Bulanan)</p>
          <p className="text-[11px] text-zinc-400 mb-4">Total daily AE dipantau per hari ({range} hari terakhir)</p>
        </div>
        <div className="flex items-center gap-1">
          {(["30", "7"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                range === r ? "bg-emerald-100 text-emerald-600" : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              {r} Hari
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} barSize={range === "30" ? 8 : 20}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
          <XAxis dataKey="tgl" tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e4e4e7" }} />
          <Bar dataKey="val" fill="#10b981" radius={[4, 4, 0, 0]} name="Aktivitas" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
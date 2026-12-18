"use client";
import { useState } from "react";
import { useJadwalFix, useKehadiran } from "@/hooks/use-dashboard";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Icons } from "@/assets";
import StatusKehadiranCard from "./StatusKehadiran";

type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

const WARNA_GARIS = ["#134e4a", "#10b981", "#6ee7b7"];

export default function JadwalFIXChart() {
  const [activeQ, setActiveQ] = useState<Quarter>(
    () => `Q${Math.floor(new Date(Date.now() + 7 * 3600_000).getUTCMonth() / 3) + 1}` as Quarter,
  );
  const { data: bulan, loading } = useJadwalFix(activeQ);
  const kehadiran = useKehadiran();

  // Satu baris per tanggal 1..31, satu kolom per bulan di kuartal.
  const chartData = Array.from({ length: 31 }, (_, i) => ({
    hari: i + 1,
    ...Object.fromEntries(bulan.map((b) => [b.bulan, b.values[i] ?? undefined])),
  }));

  return (
    <div className="flex flex-col lg:flex-row gap-4 px-4 pb-4">

      {/* Chart */}
      <div className="w-full lg:flex-1 bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <div className="flex items-center gap-2">
            <img src={Icons.Jadwal.src} className="w-4 h-auto" />
            <span className="text-sm font-bold text-zinc-800">Jadwal FIX</span>
          </div>
          <div className="flex items-center gap-1">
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

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
            <XAxis dataKey="hari" tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} interval={4} />
            <YAxis hide />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e4e4e7" }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            {bulan.map((b, i) => (
              <Line
                key={b.bulan}
                type="monotone"
                dataKey={b.bulan}
                stroke={WARNA_GARIS[i]}
                strokeWidth={2}
                dot={false}
                name={b.bulan}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>

        <div className="text-center mt-2">
          <p className="text-xs font-semibold text-emerald-500">
            {loading
              ? "Memuat..."
              : bulan.map((b) => `${b.bulan}: ${b.totalFix}`).join(" · ")}
          </p>
          <p className="text-[10px] text-zinc-400 mt-0.5">
            Jumlah jadwal FIX per tanggal mulai, {activeQ} tahun ini
          </p>
        </div>
      </div>

      {/* Status Kehadiran */}
      <div className="w-full lg:w-72 shrink-0">
        <StatusKehadiranCard
          attendanceData={kehadiran.attendanceData}
          pieData={kehadiran.pieData}
          total={kehadiran.total}
          cutiMendatang={kehadiran.cutiMendatang}
        />
      </div>

    </div>
  );
}
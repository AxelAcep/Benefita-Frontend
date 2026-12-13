"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getPesertaBulanan, type PesertaBulananResponse } from "@/lib/services/dashboard.service";

export default function FIXvsTENChart() {
  const [res, setRes] = useState<PesertaBulananResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    getPesertaBulanan()
      .then((r) => { if (!batal) setRes(r); })
      .catch((e: unknown) => { if (!batal) setError(e instanceof Error ? e.message : "Gagal memuat data."); });
    return () => { batal = true; };
  }, []);

  const angka = (n: number) => n.toLocaleString("id-ID");

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
      <p className="text-sm font-bold text-zinc-800">Peserta Fix vs Tentatif per Bulan</p>
      <p className="text-[11px] text-zinc-400">
        Training publik saja: reguler dan refreshment{res ? ` · ${res.tahun}` : ""}
      </p>

      {res && (
        <div className="mt-3 mb-4 flex gap-3">
          <div className="flex-1 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2">
            <p className="text-[11px] font-medium text-emerald-700">Total Fix</p>
            <p className="text-lg font-bold text-emerald-700">{angka(res.total.fix)}</p>
          </div>
          <div className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
            <p className="text-[11px] font-medium text-zinc-500">Total Tentatif</p>
            <p className="text-lg font-bold text-zinc-600">{angka(res.total.tentatif)}</p>
          </div>
        </div>
      )}

      {error ? (
        <p role="alert" className="py-10 text-center text-xs text-red-600">{error}</p>
      ) : !res ? (
        <p className="py-10 text-center text-xs text-zinc-400">Memuat…</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={res.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
            <XAxis dataKey="bulan" tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e4e4e7" }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="fix" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Fix" />
            <Line type="monotone" dataKey="tentatif" stroke="#6ee7b7" strokeWidth={2} dot={{ r: 3 }} name="Tentatif" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getPesertaTraining } from "@/lib/services/input.service";
import type { PesertaTrainingListItem } from "@/lib/types/input-peserta";

export interface PesertaModalTarget {
  noJadwal: string;
  judul: string;
  status: "TENTATIF" | "FIX";
  tglMulai: string | null;
  tglSelesai: string | null;
}

const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        // Tersimpan sebagai tengah malam WIB (17.00 UTC sehari sebelumnya).
        timeZone: "Asia/Jakarta",
      })
    : "-";

/** Rentang tanggal training; "-" kalau tglMulai kosong. */
export function rentangTanggal(mulai: string | null, selesai: string | null) {
  if (!mulai) return "-";
  const a = fmt(mulai);
  const b = selesai ? fmt(selesai) : null;
  return b && b !== a ? `${a} – ${b}` : a;
}

export default function PesertaJadwalModal({
  target,
  onClose,
}: {
  target: PesertaModalTarget | null;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<PesertaTrainingListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    let batal = false;
    setLoading(true);
    setError(null);
    getPesertaTraining(target.noJadwal, {
      status: target.status,
      limit: 200,
    })
      .then((res) => !batal && setRows(res.data ?? []))
      .catch((e) => !batal && setError(e instanceof Error ? e.message : "Gagal memuat peserta"))
      .finally(() => !batal && setLoading(false));
    return () => {
      batal = true;
    };
  }, [target]);

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-sm">
            Peserta {target?.status === "FIX" ? "Fix" : "Ten"} — {target?.judul}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="text-xs">
              <Link
                href={`/input/${encodeURIComponent(target?.noJadwal ?? "")}`}
                title="Buka input peserta"
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                {rentangTanggal(target?.tglMulai ?? null, target?.tglSelesai ?? null)}
              </Link>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-auto">
          {loading ? (
            <div className="flex items-center gap-2 py-8 justify-center text-xs text-zinc-400">
              <Loader2 className="w-4 h-4 animate-spin" /> Memuat peserta...
            </div>
          ) : error ? (
            <div className="py-8 text-center text-xs text-red-500">{error}</div>
          ) : rows.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              Tidak ada peserta
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-100">
                  <th className="text-left px-2 py-2 font-medium w-8">#</th>
                  <th className="text-left px-2 py-2 font-medium">Nama</th>
                  <th className="text-left px-2 py-2 font-medium">Instansi</th>
                  <th className="text-left px-2 py-2 font-medium">Jenis</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p, i) => (
                  <tr key={p.id} className="border-b border-zinc-50">
                    <td className="px-2 py-2 text-zinc-400">{i + 1}</td>
                    <td className="px-2 py-2 text-zinc-700">{p.nama}</td>
                    <td className="px-2 py-2 text-zinc-500">
                      {p.perusahaan?.company ?? "-"}
                    </td>
                    <td className="px-2 py-2 text-zinc-500">{p.ujian ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

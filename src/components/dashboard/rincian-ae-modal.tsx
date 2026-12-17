"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import Anchor from "@/components/base/anchor";
import PerusahaanLink from "@/components/base/perusahaan-link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getDailyAE, getPesertaAE } from "@/lib/services/dashboard.service";
import { rentangTanggal } from "./peserta-jadwal-modal";

/** Angka yang diklik di kartu Monitoring Aktivitas Marketing. */
export type RincianTarget = { pegawaiId: string; nama: string } & (
  | { jenis: "peserta"; status: "FIX" | "TENTATIF" }
  | { jenis: "daily"; dari: string; sampai: string }
);

const KOLOM = {
  peserta: ["Nama Peserta", "Instansi", "No Jadwal", "Kode", "Tanggal Pelatihan"],
  daily: ["Waktu", "Instansi", "Kontak Dihubungi", "Via", "Kategori", "Keterangan"],
};

const waktu = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function instansi(
  p: { noInduk: string; company: string | null; jenisInstansi: string } | null,
  cadangan: string | null,
) {
  return p ? <PerusahaanLink {...p} label={p.company || p.noInduk} /> : cadangan || "-";
}

async function ambilBaris(t: RincianTarget): Promise<{ id: string | number; sel: ReactNode[] }[]> {
  if (t.jenis === "peserta") {
    return (await getPesertaAE(t.pegawaiId, t.status)).map((p) => ({
      id: p.id,
      sel: [
        p.nama,
        instansi(p.perusahaan, p.instansi),
        <Anchor key="jadwal" name={p.noJadwal} route={`/input/${encodeURIComponent(p.noJadwal)}`} />,
        p.kodePelatihan || "-",
        rentangTanggal(p.tglMulai, p.tglSelesai),
      ],
    }));
  }
  return (await getDailyAE(t.pegawaiId, t.dari, t.sampai)).map((d) => ({
    id: d.id,
    sel: [
      waktu.format(new Date(d.createdAt)),
      instansi(d.tabPerusahaan, d.perusahaan || d.perusahaanId),
      d.nama || "-",
      d.kontak || "-",
      d.kategori || "-",
      d.keterangan || "-",
    ],
  }));
}

function keterangan(t: RincianTarget) {
  if (t.jenis === "peserta") return "Peserta training publik bulan berjalan";
  // Tanggalnya sudah kalender WIB.
  return rentangTanggal(`${t.dari}T00:00:00+07:00`, `${t.sampai}T00:00:00+07:00`);
}

export default function RincianAEModal({
  target,
  onClose,
}: {
  target: RincianTarget | null;
  onClose: () => void;
}) {
  const [baris, setBaris] = useState<Awaited<ReturnType<typeof ambilBaris>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    let batal = false;
    setBaris(null);
    setError(null);
    ambilBaris(target)
      .then((r) => !batal && setBaris(r))
      .catch((e) => !batal && setError(e instanceof Error ? e.message : "Gagal memuat rincian."));
    return () => {
      batal = true;
    };
  }, [target]);

  if (!target) return null;
  const judul =
    target.jenis === "daily" ? "Daily" : target.status === "FIX" ? "Peserta Fix" : "Peserta Ten";

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-sm">
            {judul} — {target.nama}
            {baris && ` (${baris.length})`}
          </DialogTitle>
          <DialogDescription className="text-xs">{keterangan(target)}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-auto">
          {error ? (
            <p role="alert" className="py-8 text-center text-xs text-red-500">{error}</p>
          ) : !baris ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat rincian...
            </div>
          ) : baris.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-400">Tidak ada data</p>
          ) : (
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-zinc-100 text-zinc-400">
                  {["#", ...KOLOM[target.jenis]].map((k) => (
                    <th key={k} className="whitespace-nowrap px-2 py-2 text-left font-medium">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {baris.map((b, i) => (
                  <tr key={b.id} className="border-b border-zinc-50 align-top text-zinc-700">
                    <td className="px-2 py-2 text-zinc-400">{i + 1}</td>
                    {b.sel.map((isi, k) => (
                      <td key={k} className="px-2 py-2">{isi}</td>
                    ))}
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

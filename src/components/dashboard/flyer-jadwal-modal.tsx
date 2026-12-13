"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Minus, Plus, RotateCcw } from "lucide-react";
import BaseModal from "@/components/base/base-modal";
import { getFlyerJadwal, type FlyerJadwalItem, type FlyerJadwalResponse } from "@/lib/services/dashboard.service";
import { gambarFlyer, labelPeriode } from "./flyer-jadwal-canvas";
import { canvasKeJpg, jpgKePdf, unduhBlob } from "@/lib/unduh";

/** Jenis yang masuk flyer publik. Pemilihan manual tersedia di ./flyer-jadwal-pilih. */
const JENIS_FLYER = ["REG", "Regular"];
/** Baris per halaman flyer. Lebih dari ini dipecah jadi halaman berikutnya. */
const PER_HALAMAN = 25;
const ZOOM_MIN = 1;
const ZOOM_MAX = 4;

export default function FlyerJadwalModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [res, setRes] = useState<FlyerJadwalResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string[] | null>(null);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement[]>([]);
  const viewRef = useRef<HTMLDivElement | null>(null);
  const geser = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    let batal = false;
    setRes(null);
    setError(null);
    setPreview(null);
    setZoom(1);
    getFlyerJadwal()
      .then(async (r) => {
        if (batal) return;
        setRes(r);
        const dipakai = r.data.filter((j) => JENIS_FLYER.includes(j.jenis));
        const halaman: FlyerJadwalItem[][] = [];
        for (let i = 0; i < dipakai.length; i += PER_HALAMAN) halaman.push(dipakai.slice(i, i + PER_HALAMAN));
        if (halaman.length === 0) halaman.push([]);
        const canvases = halaman.map(() => document.createElement("canvas"));
        canvasRef.current = canvases;
        for (const [i, isi] of halaman.entries()) {
          await gambarFlyer(canvases[i], {
            jadwal: isi,
            periode: r.periode,
            kontak: r.kontak,
            mulaiNomor: i * PER_HALAMAN + 1,
          });
        }
        if (!batal) setPreview(canvases.map((c) => c.toDataURL("image/jpeg", 0.9)));
      })
      .catch((err: unknown) => { if (!batal) setError(err instanceof Error ? err.message : "Gagal membuat flyer."); });
    return () => { batal = true; };
  }, [open]);

  /** Zoom dengan menjaga titik `fokus` (koordinat di viewport) tetap di tempat. */
  function ubahZoom(next: number, fokus?: { x: number; y: number }) {
    const view = viewRef.current;
    const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
    if (!view) return setZoom(z);
    const fx = fokus?.x ?? view.clientWidth / 2;
    const fy = fokus?.y ?? view.clientHeight / 2;
    const rasio = z / zoom;
    const left = (view.scrollLeft + fx) * rasio - fx;
    const top = (view.scrollTop + fy) * rasio - fy;
    setZoom(z);
    requestAnimationFrame(() => view.scrollTo({ left, top }));
  }

  // Ctrl/⌘ + scroll = zoom di titik kursor. Listener native karena onWheel
  // React pasif, sehingga preventDefault tidak mencegah zoom halaman.
  const ubahZoomRef = useRef(ubahZoom);
  ubahZoomRef.current = ubahZoom;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = view.getBoundingClientRect();
      ubahZoomRef.current(zoomRef.current * (e.deltaY < 0 ? 1.15 : 1 / 1.15), { x: e.clientX - r.left, y: e.clientY - r.top });
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => view.removeEventListener("wheel", onWheel);
  }, [preview]);

  async function unduh(format: "jpg" | "pdf") {
    const canvases = canvasRef.current;
    if (canvases.length === 0 || !res) return;
    const nama = `Flyer Jadwal Training ${labelPeriode(res.periode.dari, res.periode.sampai)}`;
    const hal = await Promise.all(canvases.map((c) => canvasKeJpg(c)));
    if (format === "pdf") return unduhBlob(jpgKePdf(hal), `${nama}.pdf`);
    // JPG tidak bisa multi-halaman: satu berkas per halaman.
    hal.forEach((h, i) => unduhBlob(h.blob, hal.length === 1 ? `${nama}.jpg` : `${nama} - Hal ${i + 1}.jpg`));
  }

  const tombol = "flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-40";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      ukuran="lg"
      judul="Download Flyer Jadwal Training"
      deskripsi={res ? `Periode ${labelPeriode(res.periode.dari, res.periode.sampai)} · sumber: kalender training` : undefined}
      footer={
        <>
          <div className="mr-auto flex items-center gap-1">
            <button type="button" aria-label="Perkecil" className={tombol} disabled={!preview || zoom <= ZOOM_MIN}
              onClick={() => ubahZoom(zoom - 0.5)}><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-12 text-center text-[11px] font-semibold text-zinc-600">{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Perbesar" className={tombol} disabled={!preview || zoom >= ZOOM_MAX}
              onClick={() => ubahZoom(zoom + 0.5)}><Plus className="h-3.5 w-3.5" /></button>
            <button type="button" aria-label="Ukuran awal" className={tombol} disabled={!preview || zoom === 1}
              onClick={() => ubahZoom(1)}><RotateCcw className="h-3.5 w-3.5" /></button>
          </div>
          <button type="button" onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-600 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
            Batal
          </button>
          {(["jpg", "pdf"] as const).map((f) => (
            <button key={f} type="button" onClick={() => unduh(f)} disabled={!preview}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <Download className="w-3.5 h-3.5" />
              Download {f.toUpperCase()}
            </button>
          ))}
        </>
      }
    >
      {error ? (
        <p role="alert" className="py-10 text-center text-sm text-red-600">{error}</p>
      ) : !preview || preview.length === 0 ? (
        <p className="flex items-center justify-center gap-2 py-10 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin" /> Menyiapkan flyer…
        </p>
      ) : (
        <div
          ref={viewRef}
          className={`h-[65vh] overflow-auto rounded-xl border border-zinc-200 bg-zinc-100 select-none ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
          onDoubleClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            ubahZoom(zoom > 1 ? 1 : 2.5, { x: e.clientX - r.left, y: e.clientY - r.top });
          }}
          onPointerDown={(e) => {
            const v = e.currentTarget;
            geser.current = { x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop };
            v.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const g = geser.current;
            if (!g) return;
            e.currentTarget.scrollTo({ left: g.left - (e.clientX - g.x), top: g.top - (e.clientY - g.y) });
          }}
          onPointerUp={() => { geser.current = null; }}
          onPointerCancel={() => { geser.current = null; }}
        >
          {preview.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Preview flyer jadwal training halaman ${i + 1}`}
              draggable={false}
              style={{ height: `${zoom * 100}%` }}
              className="mx-auto block max-w-none"
            />
          ))}
        </div>
      )}
      {preview && (
        <p className="mt-2 text-center text-[11px] text-zinc-400">
          {preview.length > 1 ? `${preview.length} halaman · ` : ""}Geser untuk memindahkan · Ctrl + scroll atau klik dua kali untuk zoom
        </p>
      )}
    </BaseModal>
  );
}

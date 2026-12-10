"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Loader2, Printer } from "lucide-react";
import {
  getJadwalTahunan,
  type JadwalTahunanItem,
  type JadwalTahunanResponse,
} from "@/lib/services/dashboard.service";

// ponytail: sementara pakai data 2026 karena data 2027 belum ditarik.
// Setelah data tahun depan ada, ganti jadi `undefined` (backend default = tahun depan).
const TAHUN_DEFAULT: number | undefined = 2026;

/*
 * Jadwal Pelatihan setahun, meniru PDF "Jadwal Training PT Benefita
 * Indonesia tahun ...". Latar (public/jadwal-tahunan) adalah potongan PDF
 * asli: header halaman 1 (angka tahun di kalender sudah dihapus), header
 * halaman lanjutan, dan footer. Tahun, kontak, dan tabel diisi di sini.
 *
 * Halaman A4 dipecah manual: tiap baris diukur dulu, lalu dibagi per
 * halaman supaya header/footer gambar tetap di tempatnya saat dicetak.
 */

const BULAN = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGS", "SEP", "OKT", "NOV", "DES"];
const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const rupiah = (n: number) => (n ? n.toLocaleString("en-US") : "");

// Warna baris per kelompok, diambil dari PDF asli. Kunci: kode kelompok,
// BNSP = kelompok sertifikasi (kodenya kosong). Kelompok lain putih.
const WARNA: Record<string, string> = {
  BNSP: "#f0ef95",
  EP: "#daeef3",
  HAZ: "#eeece1",
  EM: "#e4dfec",
  ENG: "#fde9d9",
  WM: "#d0d0d0",
  IMS: "#fbf399",
  CSR: "#d7e3ba",
  ESG: "#efcce1",
};

// Ukuran dalam mm (A4 = 210 × 297). Header/footer mengikuti tinggi gambar.
const HEADER_1 = 68.1;
const HEADER_2 = 29.8;
const FOOTER = 28.1;
const BAWAH = 297 - FOOTER - 3;
const LEBAR_KOLOM = [5, 10.5, 48, 12, 12, ...Array(12).fill(7.2), 12]; // total 185.9 mm

type Baris =
  | { jenis: "kelompok"; romawi: string; kode: string; nama: string }
  | { jenis: "item"; no: number; warna: string; item: JadwalTahunanItem }
  | { jenis: "byRequest" };

const FONT = "Tahoma, Arial, 'Liberation Sans', Helvetica, sans-serif";

export default function JadwalTahunanContainer() {
  const [data, setData] = useState<JadwalTahunanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [halaman, setHalaman] = useState<Baris[][] | null>(null);
  const ukurRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const q = Number(new URLSearchParams(window.location.search).get("tahun"));
    getJadwalTahunan(q || TAHUN_DEFAULT)
      .then((r) => {
        setData(r);
        document.title = `Jadwal Training PT Benefita Indonesia tahun ${r.tahun}`;
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Gagal memuat."));
  }, []);

  const baris: Baris[] = [];
  if (data) {
    let no = 0;
    data.kelompok.forEach((k, i) => {
      baris.push({ jenis: "kelompok", romawi: ROMAWI[i] ?? String(i + 1), kode: k.kode, nama: k.nama });
      // Kelompok berkode kosong: BNSP (judul ber-biaya uji) atau "Lainnya".
      const warna = WARNA[k.kode || (k.items[0]?.biayaUji ? "BNSP" : "")] ?? "#ffffff";
      for (const item of k.items) baris.push({ jenis: "item", no: ++no, warna, item });
    });
    if (data.byRequest.length) baris.push({ jenis: "byRequest" });
  }

  // Ukur tinggi tiap baris (lapisan tersembunyi), lalu bagi per halaman.
  useLayoutEffect(() => {
    const el = ukurRef.current;
    if (!data || !el) return;
    const mm = el.querySelector<HTMLElement>("[data-mm]")!.offsetWidth / 100;
    const kepala = el.querySelector<HTMLElement>("thead")!.offsetHeight / mm;
    const tinggi = [...el.querySelectorAll<HTMLElement>("[data-baris]")].map((r) => r.offsetHeight / mm);

    const hasil: Baris[][] = [[]];
    let y = HEADER_1 + 2 + kepala;
    baris.forEach((b, i) => {
      if (y + tinggi[i] > BAWAH && hasil[hasil.length - 1].length) {
        hasil.push([]);
        y = HEADER_2 + 2 + (b.jenis === "byRequest" ? 0 : kepala);
      }
      hasil[hasil.length - 1].push(b);
      y += tinggi[i];
    });
    setHalaman(hasil);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  if (error) return <p className="p-10 text-center text-sm text-red-600">{error}</p>;
  if (!data)
    return (
      <p className="flex items-center justify-center gap-2 p-10 text-xs text-zinc-400">
        <Loader2 className="h-4 w-4 animate-spin" /> Menyiapkan jadwal…
      </p>
    );

  return (
    <div className="min-h-screen bg-zinc-200 py-6 print:bg-white print:py-0" style={{ fontFamily: FONT }}>
      <style>{`@page { size: A4 portrait; margin: 0; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>

      <div className="mx-auto mb-4 flex w-[210mm] justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          disabled={!halaman}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-40"
        >
          <Printer className="h-3.5 w-3.5" /> Cetak / Simpan PDF
        </button>
      </div>

      {/* Lapisan ukur: lebar sama dengan tabel cetak, tidak terlihat. */}
      {!halaman && (
        <div ref={ukurRef} aria-hidden className="pointer-events-none absolute left-0 top-0 invisible">
          <div data-mm style={{ width: "100mm" }} />
          <Tabel data={data} baris={baris} denganKepala ukur />
        </div>
      )}

      {halaman?.map((isi, h) => (
        <Halaman key={h} pertama={h === 0} data={data}>
          {isi.some((b) => b.jenis !== "byRequest") && (
            <Tabel data={data} baris={isi.filter((b) => b.jenis !== "byRequest")} denganKepala />
          )}
          {isi.some((b) => b.jenis === "byRequest") && <ByRequest data={data} />}
        </Halaman>
      ))}
    </div>
  );
}

function Halaman({ pertama, data, children }: { pertama: boolean; data: JadwalTahunanResponse; children: React.ReactNode }) {
  const { kontak } = data;
  return (
    <section
      className="relative mx-auto mb-6 h-[297mm] w-[210mm] overflow-hidden bg-white shadow-lg print:mb-0 print:shadow-none"
      style={{ breakAfter: "page" }}
    >
      <img
        src={pertama ? "/jadwal-tahunan/header-1.jpg" : "/jadwal-tahunan/header-2.jpg"}
        alt=""
        className="absolute left-0 top-0 w-full"
      />
      <img src="/jadwal-tahunan/footer.jpg" alt="" className="absolute bottom-0 left-0 w-full" />

      {pertama && (
        <>
          {/* Tahun di halaman kalender. */}
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 italic"
            style={{
              left: "166.8mm",
              top: "38.6mm",
              fontFamily: "'Arial Black', Arial, sans-serif",
              fontWeight: 900,
              fontSize: "13.5mm",
              color: "#ffffff",
              WebkitTextStroke: "0.9mm #2e7d32",
              paintOrder: "stroke fill",
              letterSpacing: "-0.3mm",
            }}
          >
            {data.tahun}
          </span>
          <Kontak kontak={kontak} className="left-[89.5mm] top-[51.5mm] max-w-[44mm] text-[2.7mm] text-zinc-900" email />
        </>
      )}
      <Kontak kontak={kontak} className="bottom-[10mm] left-[99mm] text-[2.9mm] text-white" />

      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: `${(pertama ? HEADER_1 : HEADER_2) + 1}mm` }}
      >
        {children}
      </div>
    </section>
  );
}

function Kontak({
  kontak,
  className,
  email,
}: {
  kontak: JadwalTahunanResponse["kontak"];
  className: string;
  email?: boolean;
}) {
  const wa = [kontak.phone, kontak.nama && `(${kontak.nama.toUpperCase()})`].filter(Boolean).join(" ");
  return (
    <p className={`absolute leading-tight ${className}`} style={{ fontFamily: "Arial, sans-serif" }}>
      WA/Phone
      <br />
      {wa || "-"}
      {email && (
        <>
          <br />
          <span className="break-all">e-mail : {kontak.email}</span>
        </>
      )}
    </p>
  );
}

function Tabel({
  data,
  baris,
  denganKepala,
  ukur,
}: {
  data: JadwalTahunanResponse;
  baris: Baris[];
  denganKepala?: boolean;
  ukur?: boolean;
}) {
  const th = "border border-zinc-600 px-0.5 font-bold";
  const td = "border border-black px-[0.6mm] py-[0.4mm] align-middle";
  return (
    <table
      className="border-collapse text-black"
      style={{ tableLayout: "fixed", width: `${LEBAR_KOLOM.reduce((a, b) => a + b, 0)}mm`, fontSize: "2.3mm", lineHeight: 1.15 }}
    >
      <colgroup>
        {LEBAR_KOLOM.map((w, i) => (
          <col key={i} style={{ width: `${w}mm` }} />
        ))}
      </colgroup>
      {denganKepala && (
        <thead className="bg-black text-center text-white" style={{ borderBottom: "0.6mm solid #e00000" }}>
          <tr style={{ height: "5.5mm" }}>
            <th rowSpan={2} className={th}>NO</th>
            <th rowSpan={2} className={th}>KODE</th>
            <th rowSpan={2} className={th}>JUDUL PELATIHAN</th>
            <th rowSpan={2} className={th}>Online<br />(Rp)</th>
            <th rowSpan={2} className={th}>Offline<br />(Rp)</th>
            <th colSpan={12} className={th}>{data.tahun}</th>
            <th rowSpan={2} className={th}>Biaya Uji<br />(Rp)</th>
          </tr>
          <tr style={{ height: "5mm" }}>
            {BULAN.map((b) => (
              <th key={b} className={th}>{b}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {baris.map((b, i) =>
          b.jenis === "kelompok" ? (
            <tr key={i} data-baris={ukur ? "" : undefined} className="bg-white font-bold" style={{ height: "5.5mm", fontSize: "2.7mm" }}>
              <td className={`${td} text-center`}>{b.romawi}</td>
              <td className={`${td} text-center`}>{b.kode}</td>
              <td colSpan={16} className={td}>{b.nama}</td>
            </tr>
          ) : b.jenis === "item" ? (
            <tr key={i} data-baris={ukur ? "" : undefined} style={{ background: b.warna, height: "7mm", fontSize: "2.2mm" }}>
              <td className={`${td} text-center`}>{b.no}</td>
              <td className={`${td} whitespace-nowrap text-center font-bold`}>{b.item.kode}</td>
              <td className={td}>{b.item.judul}</td>
              <td className={`${td} whitespace-nowrap text-right`}>{rupiah(b.item.online)}</td>
              <td className={`${td} whitespace-nowrap text-right`}>{rupiah(b.item.offline)}</td>
              {b.item.bulan.map((isi, m) => (
                <td key={m} className={`${td} text-center`} style={{ fontSize: "1.95mm" }}>
                  {isi.map((j, n) => (
                    <Fragment key={n}>
                      {n > 0 && <div className="my-[0.3mm] border-t border-red-600" />}
                      <div className="whitespace-nowrap">{j.tanggal}</div>
                      <div>({j.lokasi})</div>
                    </Fragment>
                  ))}
                </td>
              ))}
              <td className={`${td} whitespace-nowrap text-right font-bold`}>{rupiah(b.item.biayaUji)}</td>
            </tr>
          ) : (
            ukur && (
              <tr key={i} data-baris="">
                <td colSpan={18} className="p-0">
                  <ByRequest data={data} />
                </td>
              </tr>
            )
          ),
        )}
      </tbody>
    </table>
  );
}

function ByRequest({ data }: { data: JadwalTahunanResponse }) {
  return (
    <div className="pt-[2mm] text-black" style={{ width: "192mm", fontSize: "2.4mm", lineHeight: 1.3 }}>
      <p className="font-bold">
        {ROMAWI[data.kelompok.length] ?? data.kelompok.length + 1}. Pelatihan publik (Public Training) dijadwalkan
        setelah ada permintaan (by request)
      </p>
      {data.byRequest.map((t, i) => (
        <p key={t.kode}>
          {i + 1}. {t.kode} _{t.judul}
        </p>
      ))}
    </div>
  );
}

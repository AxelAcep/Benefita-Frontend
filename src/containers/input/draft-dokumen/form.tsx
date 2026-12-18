"use client";
import { angkaRibuan, hanyaDigit } from "@/lib/utils";
import { useState } from "react";
import { TextInput } from "@/components/base/form-field";
import { useCan } from "@/hooks/use-can";
import { saveDokumenPembayaran } from "@/lib/services/dokumen-pembayaran.service";
import { PilihPesertaLain } from "../components/pilih-peserta-lain";
import type { JenisDokumen, IsianDokumen, DokumenPembayaranData } from "@/lib/types/dokumen-pembayaran";
export type { JenisDokumen };

const uang = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const angka = (value: string | number) => new Intl.NumberFormat("en-US").format(Number(value) || 0);
const tanggal = (value: string) =>
  new Date(value + "T00:00:00Z").toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" });
const monetary = ["harga", "ppn", "diskon", "total", "dibayar", "subtotal", "pph23"];
type Field = [keyof IsianDokumen, string];

/**
 * Rumus invoice (permintaan Finance 27-11-26), sama dengan yang dihitung ulang di server:
 *   Pembayaran saat Penyimpanan = Biaya × Jumlah Peserta − Diskon
 *   PPh 23 (2%)                 = 2% dari Pembayaran saat Penyimpanan (boleh diubah)
 *   Total Tagihan               = Pembayaran saat Penyimpanan − PPh 23
 */
function hitung(isian: IsianDokumen, pph23?: number) {
  const subtotal = Math.max(0, Number(isian.harga || 0) * Math.max(1, Number(isian.jumlahPeserta || 1)) - Number(isian.diskon || 0));
  const pph = pph23 ?? Math.round(subtotal * 0.02);
  return { subtotal: String(subtotal), pph23: String(pph), total: String(Math.max(0, subtotal - pph)) };
}

function terbilang(n: number): string {
  const a = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  if (n === 0) return "nol";
  if (n < 12) return a[n];
  if (n < 20) return terbilang(n - 10) + " belas";
  if (n < 100) return terbilang(Math.floor(n / 10)) + " puluh" + (n % 10 ? " " + terbilang(n % 10) : "");
  if (n < 200) return "seratus" + (n % 100 ? " " + terbilang(n % 100) : "");
  if (n < 1000) return terbilang(Math.floor(n / 100)) + " ratus" + (n % 100 ? " " + terbilang(n % 100) : "");
  if (n < 2000) return "seribu" + (n % 1000 ? " " + terbilang(n % 1000) : "");
  for (const [scale, label] of [[1e9, "miliar"], [1e6, "juta"], [1e3, "ribu"]] as const) {
    if (n >= scale) return terbilang(Math.floor(n / scale)) + " " + label + (n % scale ? " " + terbilang(n % scale) : "");
  }
  return "";
}
const kapital = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

const REKENING = [
  ["Bank Mandiri", "KCP Jakarta - Pancoran", "Rek. No. 124-00-0651863-4"],
  ["Bank Mandiri", "KCP Cikarang, Jababeka Roxy", "Rek. No. 156-00-1966196-8"],
  ["Bank Permata", "Cabang Gedung Menara Hijau", "Jakarta Selatan", "Rek. No. 701 580 206"],
];

function RekeningDanNote() {
  return (
    <div className="text-[9.5pt] leading-snug">
      {REKENING.map((r, i) => (
        <p key={i} className="mb-3">
          {r.map((baris) => <span key={baris} className="block">{baris}</span>)}
          <span className="block">a.n. PT Benefita Indonesia</span>
        </p>
      ))}
      <p className="mt-5 text-red-600">NOTE:</p>
      <p>- Harap Mencantumkan No. Invoice atau nama<br />perusahaan pada saat melakukan pembayaran</p>
      <p className="mt-3">- Konfirmasi pembayaran via<br />E-mail: billing@benefita.com<br />Fax. : 021 - 89111662</p>
    </div>
  );
}

/** Invoice cetak, mengikuti format invoice Benefita yang dipakai Finance saat ini. */
function CetakInvoice({ paper }: { paper: IsianDokumen }) {
  const qty = Math.max(1, Number(paper.jumlahPeserta || 1));
  const amount = Number(paper.harga) * qty;
  const sel = "border border-zinc-900 px-2 py-1.5 align-top";
  return (
    <article className="billing-print hidden text-[10pt]">
      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td className={`${sel} w-[62%] bg-[#fffbd6]`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-benefita.png" alt="Benefita" className="h-7" />
              <p className="mt-1 text-[7.5pt] leading-tight">
                Jababeka Education Park Jl. Ki Hajar Dewantara Blok 2A No.159 Cikarang - Bekasi 17550<br />
                Telp. 021-89111660 Fax. 021-89111662 E-mail: info@benefita.com
              </p>
            </td>
            <td className={sel}>No. : {paper.nomor}</td>
          </tr>
          <tr>
            <td className={`${sel} py-4 text-center text-[22pt] font-bold tracking-wide text-red-600`}>INVOICE</td>
            <td className={sel}>Po. No. {paper.noPO}</td>
          </tr>
          <tr>
            <td colSpan={2} className={sel}>
              <p>Kepada : {paper.instansi}</p>
              {paper.alamat && <p className="mt-1 pl-14 text-[9pt]">{paper.alamat}</p>}
            </td>
          </tr>
        </tbody>
      </table>
      <table className="w-full border-collapse">
        <thead>
          <tr className="text-center font-normal">
            <th className={`${sel} w-8 font-normal`}>No</th>
            <th className={`${sel} font-normal`}>Description</th>
            <th className={`${sel} w-14 font-normal`}>Qty</th>
            <th className={`${sel} w-28 font-normal`}>Price</th>
            <th className={`${sel} w-36 font-normal`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className={`${sel} text-center`}>1</td>
            <td className={sel}>
              <p className="font-bold underline">Pelatihan</p>
              <p>{paper.judul}</p>
              <p className="mt-2">{[paper.kota, paper.periode].filter(Boolean).join(", ")}</p>
              {paper.namaPeserta && <p className="mt-2">A n: {paper.namaPeserta}</p>}
            </td>
            <td className={`${sel} text-center`}>{qty}</td>
            <td className={`${sel} text-right`}>{angka(paper.harga)}</td>
            <td className={`${sel} text-right`}>Rp. {angka(amount)}</td>
          </tr>
          {Number(paper.diskon) > 0 && (
            <tr><td colSpan={4} className={`${sel} text-right`}>Diskon</td><td className={`${sel} text-right`}>- Rp. {angka(paper.diskon)}</td></tr>
          )}
          {Number(paper.pph23) > 0 && (
            <tr><td colSpan={4} className={`${sel} text-right`}>PPh 23 (2%)</td><td className={`${sel} text-right`}>- Rp. {angka(paper.pph23)}</td></tr>
          )}
          {Number(paper.ppn) > 0 && (
            <tr><td colSpan={4} className={`${sel} text-right`}>PPN</td><td className={`${sel} text-right`}>Rp. {angka(paper.ppn)}</td></tr>
          )}
          <tr>
            <td colSpan={4} className={`${sel} text-right font-bold`}>TOTAL</td>
            <td className={`${sel} text-right`}>Rp. {angka(paper.total)}</td>
          </tr>
          <tr>
            <td colSpan={5} className={`${sel} bg-[#fffbd6] py-3 text-center`}>{kapital(terbilang(Number(paper.total)))} Rupiah</td>
          </tr>
        </tbody>
      </table>
      {!(Number(paper.ppn) > 0) && <p className="mt-1 text-[9pt]">* Tidak dikenakan PPN 11%</p>}
      <div className="mt-8 grid grid-cols-[1fr_15rem] gap-6">
        <RekeningDanNote />
        <div className="text-[10pt]">
          <p>Cikarang, {tanggal(paper.tanggal)}</p>
          <p>Benefita Training &amp; Event</p>
          <p>{paper.jabatan || "Finance"}</p>
          <div className="h-24" />
          <p className="font-bold">{paper.administrasi || "________________"}</p>
        </div>
      </div>
    </article>
  );
}

function CetakKwitansi({ paper }: { paper: IsianDokumen }) {
  return (
    <article className="billing-print hidden">
      <header className="mb-8 border-b-2 border-zinc-900 pb-4"><h1 className="text-2xl font-bold">BENEFITA</h1><h2 className="mt-2 text-xl font-semibold uppercase">Kwitansi</h2><p>{paper.nomor}</p></header>
      <div className="mb-6 grid grid-cols-2 gap-5"><div><p className="font-semibold">Diterima dari</p><p>{paper.instansi}</p><p>{paper.alamat}</p><p>Peserta: {paper.namaPeserta}</p></div><div><p>Tanggal: {tanggal(paper.tanggal)}</p>{paper.noPO && <p>No. PO: {paper.noPO}</p>}</div></div>
      <table className="mb-6 w-full border-collapse"><thead><tr className="border-b border-zinc-900"><th className="py-2 text-left">Keterangan</th><th className="py-2 text-right">Jumlah</th></tr></thead><tbody><tr className="border-b border-zinc-300"><td className="py-3">{paper.kode} — {paper.judul}<br />{paper.periode}<br />{paper.kota}</td><td className="text-right">{uang(paper.dibayar)}</td></tr></tbody></table>
      <p className="rounded border border-zinc-300 p-3">Terbilang: {terbilang(Number(paper.dibayar))} rupiah</p>
      <div className="ml-auto mt-14 w-64 text-center"><p>{paper.kota}{paper.kota ? ", " : ""}{tanggal(paper.tanggal)}</p><div className="h-20" /><p className="font-semibold">{paper.administrasi || "________________"}</p><p>{paper.jabatan}</p></div>
    </article>
  );
}

export function DraftDokumenForm({ data, jenis, noJadwal, idPeserta }: { data: DokumenPembayaranData; jenis: JenisDokumen; noJadwal: string; idPeserta: string }) {
  const [isian, setIsian] = useState(data.isian), [saved, setSaved] = useState(data);
  const [saving, setSaving] = useState(false), [error, setError] = useState<string | null>(null), [message, setMessage] = useState<string | null>(null);
  const [lainIds, setLainIds] = useState(data.pesertaLainIds);
  // Salinan milik dokumen bersama: dicetak saja, diubah lewat peserta utamanya.
  const editable = useCan("input", "update") && !saved.grupUtama;
  const dirty = JSON.stringify(isian) !== JSON.stringify(saved.isian)
    || JSON.stringify([...lainIds].sort()) !== JSON.stringify([...saved.pesertaLainIds].sort());
  const invoice = jenis === "invoice";
  const title = invoice ? "Invoice" : "Kwitansi";

  const set = (name: keyof IsianDokumen, value: string) => {
    setIsian((v) => {
      const next = { ...v, [name]: value };
      if (!invoice) return next;
      // Biaya, jumlah peserta, atau diskon berubah: hitung ulang semuanya (PPh 23 kembali 2%).
      if (name === "harga" || name === "jumlahPeserta" || name === "diskon") return { ...next, ...hitung(next) };
      // PPh 23 diubah manual: total menyesuaikan.
      if (name === "pph23") return { ...next, ...hitung(next, Number(value) || 0) };
      return next;
    });
    setError(null);
    setMessage(null);
  };

  function fields(items: Field[]) {
    return items.map(([name, label]) => {
      const readOnly = !editable || name === "nomor" || name === "kode"
        || (invoice && ["subtotal", "total"].includes(name))
        || (!invoice && ["harga", "ppn", "diskon", "total"].includes(name));
      return (
        <TextInput key={name} label={label} aria-label={label}
          value={monetary.includes(name) ? angkaRibuan(isian[name]) : isian[name]} readOnly={readOnly}
          type={name === "tanggal" ? "date" : name === "jumlahPeserta" ? "number" : "text"}
          inputMode={monetary.includes(name) ? "numeric" : undefined}
          min={name === "jumlahPeserta" ? 1 : 0} step={1}
          placeholder={name === "nomor" ? "Nomor dibuat saat simpan" : undefined}
          onChange={(e) => set(name, monetary.includes(name) ? hanyaDigit(e.target.value) : e.target.value)} />
      );
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError(null); setMessage(null);
    try {
      const result = await saveDokumenPembayaran(noJadwal, idPeserta, jenis, isian, saved.dokumen?.versi ?? 0, lainIds);
      setSaved(result); setIsian(result.isian); setLainIds(result.pesertaLainIds);
      setMessage(`${title} tersimpan: ${result.dokumen?.nomor}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan dokumen.");
    } finally {
      setSaving(false);
    }
  }

  const paper = saved.isian;
  const fieldPembayaran: Field[] = invoice
    ? [["kode", "Kode Pelatihan"], ["judul", "Judul Pelatihan"], ["kota", "Kota"], ["periode", "Periode Pelatihan"],
       ["harga", "Biaya per Peserta (Rp)"], ["jumlahPeserta", "Jumlah Peserta"], ["diskon", "Diskon (Rp)"],
       ["subtotal", "Pembayaran saat Penyimpanan (Rp)"], ["pph23", "PPh 23 (2%) (Rp)"], ["total", "Total Tagihan (Rp)"]]
    : [["kode", "Kode Pelatihan"], ["judul", "Judul Pelatihan"], ["kota", "Kota"], ["periode", "Periode Pelatihan"],
       ["harga", "Biaya (Rp)"], ["diskon", "Diskon (Rp)"], ["total", "Total Tagihan (Rp)"], ["dibayar", "Uang Diterima (Rp)"]];

  return <>
    <form onSubmit={save} className="billing-editor grid gap-5">
      <section className="rounded-xl border border-zinc-200 bg-white p-5"><h2 className="mb-3 font-semibold">Identitas Dokumen</h2>
        <div className="grid gap-3 sm:grid-cols-2">{fields([["nomor", `No. ${title}`], ["tanggal", "Tanggal Dokumen"], ["noPO", "No. PO"], ["namaPeserta", "Nama Peserta"], ["instansi", "Instansi"], ["alamat", "Alamat"]])}</div></section>
      <section className="rounded-xl border border-zinc-200 bg-white p-5"><h2 className="mb-3 font-semibold">Pelatihan dan Pembayaran</h2>
        <div className="grid gap-3 sm:grid-cols-2">{fields(fieldPembayaran)}</div>
        <p className="mt-2 text-xs text-zinc-500">
          {invoice
            ? "Pembayaran saat Penyimpanan = Biaya × Jumlah Peserta − Diskon. PPh 23 terisi 2% otomatis dan boleh diubah (isi 0 bila tidak dipotong). Total Tagihan = Pembayaran saat Penyimpanan − PPh 23."
            : "Nilai tagihan mengikuti invoice. Uang Diterima terisi total tagihan; ubah bila jumlah yang benar-benar diterima berbeda."}
        </p></section>
      {saved.grupUtama ? (
        <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Peserta ini bagian dari {title.toLowerCase()} bersama. Ubah lewat{" "}
          <a className="font-medium underline" href={`/input/${encodeURIComponent(noJadwal)}/${jenis}/${saved.grupUtama}`}>peserta utamanya</a>.
        </p>
      ) : (
        <PilihPesertaLain
          noJadwal={noJadwal}
          utamaId={Number(idPeserta)}
          value={lainIds}
          disabled={!editable || saving}
          onChange={(ids, nama) => {
            setLainIds(ids);
            setIsian((v) => {
              const next = { ...v, namaPeserta: nama.join(", ") || v.namaPeserta };
              // Invoice bersama: jumlah peserta mengikuti pilihan (server juga memaksanya).
              return invoice ? { ...next, jumlahPeserta: String(1 + ids.length), ...hitung({ ...next, jumlahPeserta: String(1 + ids.length) }) } : next;
            });
            setError(null); setMessage(null);
          }}
          alasanTerkunci={(p) => {
            if (!(p.pegawaiKonfirmasi || p.konfirmasiOleh)) return "Belum dikonfirmasi.";
            const punya = invoice ? p.noInvoice : p.noKwitansi;
            return punya && punya !== saved.dokumen?.nomor ? `Sudah punya ${title.toLowerCase()} ${punya}.` : null;
          }}
        />
      )}
      <section className="rounded-xl border border-zinc-200 bg-white p-5"><h2 className="mb-3 font-semibold">Petugas Dokumen</h2>
        <div className="grid gap-3 sm:grid-cols-2">{fields([["administrasi", "Nama Administrasi"], ["jabatan", "Jabatan"]])}</div></section>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}{message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
      <div className="flex flex-wrap gap-3">
        {editable && <button disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Menyimpan..." : `Simpan ${title}`}</button>}
        <button type="button" disabled={!saved.dokumen || dirty || saving} onClick={() => window.print()} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:opacity-40">Cetak / Simpan PDF</button>
        {dirty && <span className="self-center text-xs text-zinc-500">Ada perubahan yang belum disimpan.</span>}
      </div>
    </form>
    {saved.dokumen && (invoice ? <CetakInvoice paper={paper} /> : <CetakKwitansi paper={paper} />)}
    <style>{`@media print { @page {size:A4; margin:15mm} body * {visibility:hidden} .billing-print,.billing-print * {visibility:visible} .billing-print {display:block!important;position:absolute;left:0;top:0;width:100%;color:#000;background:#fff;font-size:11pt;-webkit-print-color-adjust:exact;print-color-adjust:exact} .billing-print header {display:block!important} .billing-editor {display:none!important} }`}</style>
  </>;
}

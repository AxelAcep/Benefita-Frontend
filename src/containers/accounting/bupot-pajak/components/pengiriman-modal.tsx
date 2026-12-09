"use client";

import { useState } from "react";
import { BaseModal } from "@/components/base/base-modal";
import {
  kodePelTgl,
  rupiah,
  type PengirimanPayload,
  type RekapPengirimanItem,
} from "@/lib/types/invoice-pelatihan";

interface Props {
  row: RekapPengirimanItem;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: PengirimanPayload) => void;
}

type Teks = Exclude<keyof PengirimanPayload, "bupot">;

const inputCls =
  "w-full px-3 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-700 outline-none focus:border-emerald-300 transition-all bg-white";

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block space-y-1 ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-[11px] text-zinc-500 font-medium">{label}</span>
      {children}
    </label>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] text-zinc-400">{label}</p>
      <p className="text-xs text-zinc-700 font-medium whitespace-pre-line">{value || "-"}</p>
    </div>
  );
}

export function PengirimanModal({ row, saving, onClose, onSubmit }: Props) {
  const p = row.pengiriman;
  const [form, setForm] = useState<Record<Teks, string>>({
    berkas: p?.berkas ?? "Belum",
    ditujukan: p?.ditujukan ?? "",
    penerima: p?.penerima ?? "",
    namaPerusahaan: p?.namaPerusahaan ?? row.instansi ?? "",
    alamat: p?.alamat ?? "",
    noTelp: p?.noTelp ?? "",
    dokumen: p?.dokumen ?? "",
    kurir: p?.kurir ?? "",
    noResi: p?.noResi ?? "",
    tanggalKirim: p?.tanggalKirim ?? "",
    tanggalBupot: p?.tanggalBupot ?? "",
    catatan: p?.catatan ?? "",
  });
  const [bupot, setBupot] = useState(p?.bupot ?? false);

  const bind = (k: Teks) => ({
    value: form[k],
    maxLength: 500,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value })),
    className: inputCls,
  });

  return (
    <BaseModal
      open
      onClose={onClose}
      kunci={saving}
      ukuran="lg"
      judul="Pengiriman & Bupot Pajak"
      deskripsi={row.noInvoice}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...form, tanggalBupot: bupot ? form.tanggalBupot : "", bupot });
      }}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-1.5 border border-zinc-200 rounded-lg text-xs text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 mb-4 rounded-xl bg-zinc-50 border border-zinc-100">
        <Info label="Instansi" value={row.instansi} />
        <Info label="Peserta" value={row.nama} />
        <Info label="Kode. Pel/Tgl" value={kodePelTgl(row)} />
        <Info label="No. Kwitansi" value={row.noKwitansi} />
        <Info label="Harga" value={rupiah(row.harga)} />
        <Info label="Bayar" value={rupiah(row.bayar)} />
        <Info label="Status" value={row.status} />
        <Info label="ACC" value={row.acc} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Status Berkas">
          <select {...bind("berkas")}>
            <option value="Belum">Belum</option>
            <option value="Terkirim">Terkirim</option>
          </select>
        </Field>
        <Field label="Ditujukan">
          <input {...bind("ditujukan")} />
        </Field>
        <Field label="Nama Penerima">
          <input {...bind("penerima")} />
        </Field>
        <Field label="Nama Perusahaan">
          <input {...bind("namaPerusahaan")} />
        </Field>
        <Field label="Alamat" full>
          <textarea rows={2} {...bind("alamat")} />
        </Field>
        <Field label="No. Telp">
          <input {...bind("noTelp")} />
        </Field>
        <Field label="Dokumen yang dikirim">
          <input placeholder="Invoice, kwitansi, faktur pajak..." {...bind("dokumen")} />
        </Field>
        <Field label="Kurir">
          <input {...bind("kurir")} />
        </Field>
        <Field label="No. Resi">
          <input {...bind("noResi")} />
        </Field>
        <Field label="Tanggal Kirim">
          <input type="date" {...bind("tanggalKirim")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Bupot">
            <select
              value={bupot ? "1" : "0"}
              onChange={(e) => setBupot(e.target.value === "1")}
              className={inputCls}
            >
              <option value="0">Belum</option>
              <option value="1">Sudah</option>
            </select>
          </Field>
          <Field label="Tanggal Bupot">
            <input type="date" disabled={!bupot} {...bind("tanggalBupot")} />
          </Field>
        </div>
        <Field label="Catatan" full>
          <textarea rows={2} {...bind("catatan")} />
        </Field>
      </div>
    </BaseModal>
  );
}

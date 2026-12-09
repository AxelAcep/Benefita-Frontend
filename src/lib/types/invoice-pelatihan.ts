/** Satu baris invoice pelatihan = satu peserta yang sudah punya No. Invoice. */
export interface InvoicePelatihanItem {
  id: number;
  noJadwal: string;
  noKwitansi: string | null;
  noInvoice: string;
  tanggalInvoice: string | null;
  nama: string;
  instansi: string | null;
  kodePelatihan: string | null;
  tglMulai: string | null;
  tglSelesai: string | null;
  harga: number;
  bayar: number;
  acc: string | null;
  status: "Lunas" | "B. Bayar";
}

export interface PengirimanDokumen {
  berkas: string | null;
  ditujukan: string | null;
  penerima: string | null;
  namaPerusahaan: string | null;
  alamat: string | null;
  noTelp: string | null;
  dokumen: string | null;
  kurir: string | null;
  noResi: string | null;
  /** yyyy-mm-dd */
  tanggalKirim: string | null;
  bupot: boolean;
  tanggalBupot: string | null;
  catatan: string | null;
}

export interface RekapPengirimanItem extends InvoicePelatihanItem {
  pengiriman: (PengirimanDokumen & { id: number; updatedAt: string }) | null;
}

export type PengirimanPayload = Partial<PengirimanDokumen>;

export const rupiah = (n: number) => (n ? `Rp${n.toLocaleString("id-ID")}` : "0");

const tglWib = (iso: string, opt: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", ...opt });

/** "WM-01 /\n04-06 Mei 2026" seperti tampilan lama. */
export function kodePelTgl(row: Pick<InvoicePelatihanItem, "kodePelatihan" | "tglMulai" | "tglSelesai">) {
  const kode = row.kodePelatihan ?? "-";
  if (!row.tglMulai) return kode;
  const akhir = row.tglSelesai ?? row.tglMulai;
  return `${kode} /\n${tglWib(row.tglMulai, { day: "2-digit" })}-${tglWib(akhir, { day: "2-digit", month: "long", year: "numeric" })}`;
}

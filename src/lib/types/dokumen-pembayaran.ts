export type JenisDokumen = "invoice" | "kwitansi";
export interface IsianDokumen {
  nomor:string; tanggal:string; noPO:string; namaPeserta:string; instansi:string; alamat:string;
  kode:string; judul:string; kota:string; periode:string;
  harga:string; ppn:string; diskon:string; total:string; dibayar:string; administrasi:string; jabatan:string;
  /** Invoice: jumlah peserta yang ditagihkan (Biaya × Jumlah Peserta). */
  jumlahPeserta:string;
  /** Invoice: Pembayaran saat Penyimpanan = Biaya × Jumlah Peserta − Diskon. */
  subtotal:string;
  /** Invoice: PPh 23 (2% dari Pembayaran saat Penyimpanan). */
  pph23:string;
}
export interface DokumenPembayaranData {
  dokumen:{id:number;nomor:string;versi:number}|null;
  isian:IsianDokumen;
}

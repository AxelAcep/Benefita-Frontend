export interface Konfirmasi {
  id: number;
  noKonfirmasi: string;
  tanggalKonfirmasi: string;
  tanggalPelatihan: string | null;
  metode: string;
  lokasiTraining: string | null;
  alamatLokasi: string | null;
  kotaTraining: string | null;
  kepada: string | null;
  kodePelatihan: string | null;
  namaPeserta: string;
  jabatan: string | null;
  kontak: string | null;
  filePath: string | null;
  instansi: string | null;
  noIndukInstansi: string | null;
  noJadwal: string;
  pesertaTrainingId: number;
  dibuatOlehId: string | null;
  createdAt: string;
  updatedAt: string;
  jadwalTraining: {
    noJadwal: string;
    judulLengkap: string;
    judulPendek: string;
    kodePelatihan: string;
    metode: string;
    tglMulai: string | null;
    tglSelesai: string | null;
  };
  pesertaTraining: { id: number; nama: string; jabatan: string | null };
  dibuatOleh: { id: string; nama: string } | null;
}

export interface KonfirmasiPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetListKonfirmasiResponse {
  data: Konfirmasi[];
  meta: KonfirmasiPagination;
}

export interface CreateKonfirmasiRequest {
  pesertaTrainingId: number;
  metode: string;
  lokasiTraining?: string;
  alamatLokasi?: string;
  kotaTraining?: string;
  tanggalPelatihan?: string;
  kepada?: string;
  namaPeserta?: string;
  jabatan?: string;
  kontak?: string;
  noIndukInstansi?: string;
  /** Rupiah; disimpan ke peserta dan dipakai invoice. Kosong = tidak diubah. */
  biaya?: number;
  diskon?: number;
  cashback?: number;
  file?: File;
  /** Peserta lain yang ikut satu surat (nomor dan berkas sama). Hanya saat membuat. */
  pesertaLainIds?: number[];
}

export type UpdateKonfirmasiRequest = Omit<
  CreateKonfirmasiRequest,
  "pesertaTrainingId"
>;

export interface JadwalPindah {
  noJadwal: string;
  kodePelatihan: string;
  judulLengkap: string;
  tglMulai: string;
  tglSelesai: string | null;
  kota: string;
  lokasiDetail: string | null;
  metode: string;
}

export interface PesertaPindah {
  id: number;
  nama: string;
  status: string;
  metode: string | null;
  perusahaan: { company: string | null } | null;
}

export interface RencanaPindah {
  asal: JadwalPindah;
  tujuan: JadwalPindah | null;
  peserta: PesertaPindah[];
  pesan: string | null;
}

export interface PindahPesertaRequest {
  pesertaIds: number[];
  semua: boolean;
  tujuanNoJadwal: string;
  tujuanTanggal: string;
}

export interface HasilPindah { jumlah: number; tujuan: JadwalPindah }

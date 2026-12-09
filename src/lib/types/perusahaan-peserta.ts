export interface PesertaLengkapPerusahaan {
  id: number;
  nama: string;
  jabatan: string | null;
  statusKaryawan: string | null;
  kodePelatihan: string | null;
  periodePelatihan: string | null;
  noJadwal: string | null;
}

export interface PesertaLengkapDetail extends PesertaLengkapPerusahaan {
  tanggalPelatihan: string | null;
  instansi: string | null;
  noSertifikat: string | null;
  noReg: string | null;
  ujian: string | null;
  jadwal: {
    judulLengkap: string;
    tglMulai: string | null;
    tglSelesai: string | null;
    metode: string;
    kota: string;
  } | null;
  /** Data kontak dari PesertaTraining; null untuk sertifikat lama yang tidak terhubung. */
  peserta: {
    noHp: string | null;
    noTelp: string | null;
    email: string | null;
    alamat: string | null;
    dep: string | null;
    tempatLahir: string | null;
    tanggalLahir: string | null;
    jenisKelamin: string | null;
    gender: string | null;
    alamatPengirimanSertifikat: string | null;
    catatan: string | null;
  } | null;
}

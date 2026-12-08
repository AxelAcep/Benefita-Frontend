/**
 * acc* berisi NAMA pemilik dari HakAksesKaryawan, dipisah koma bila lebih
 * dari satu. status* berisi status akun (MA, MU, AM, -) dan dipakai bila
 * tidak ada pemilik. Dulu acc* berisi dua huruf pertama kolom teks warisan
 * MySQL, sehingga 76% perusahaan tampil "MA" seolah-olah itu orang.
 */
export interface AkunPerusahaan {
  noInduk: string;
  perusahaan: string;
  jenisInstansi: string;
  waktu: string | null;
  action: string | null;
  accEnv: string | null;
  statusEnv: string | null;
  diKontakTerakhirEnv: string | null;
  enviro: number | null;
  accCsr: string | null;
  statusCsr: string | null;
  diKontakTerakhirCsr: string | null;
  csr: number | null;
  accTsm: string | null;
  statusTsm: string | null;
  diKontakTerakhirTsm: string | null;
  tsm: number | null;
  accEpm: string | null;
  statusEpm: string | null;
  diKontakTerakhirEpm: string | null;
  epm: number | null;
  hp: string | null;
}

/** value: "pegawai:<id>" atau "status:<MA|MU|AM|->". */
export interface AkunOpsi {
  value: string;
  label: string;
}

export interface PengirimanBrosur {
  id: string;
  noInduk: string;
  jenisInstansi: string;
  acc: string | null;
  nama: string;
  jabatan: string;
  perusahaan: string;
  followUp: string | null;
  tanggalKirim: string | null;
}

export const JAM = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"] as const;
export interface RekapAktivitas {
  id: string;
  nama: string;
  jam: Record<string, number>;
  diLuarJam: number;
}
export interface RekapDailyAE {
  id: string;
  nama: string;
  hari: Partial<Record<number, number>>;
}

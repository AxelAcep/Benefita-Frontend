const API_URL = process.env.NEXT_PUBLIC_API_URL;
import { fetchWithAuth } from "./login.service";
import { apiGetResponse } from "@/lib/api/client";

// ─── Types ───

export interface AERow {
  pegawaiId: string;
  /** Tanggal WIB Senin–Jumat yang dihitung, "YYYY-MM-DD". */
  tanggalHarian: string[];
  initial: string;
  name: string;
  senin: number;
  selasa: number;
  rabu: number;
  kamis: number;
  jumat: number;
  fix: number;
  ten: number;
  env: number;
  csr: number;
  tsm: number;
  epm: number;
  /** Log perubahan data perusahaan oleh AE ini, bulan berjalan. */
  updateData: number;
  jabatan: string;
  /** Daily hari ini (WIB). */
  hariIni: number;
  /** Daily per 7 hari bergulir, 4 jendela, terlama dulu. */
  mingguan: number[];
  /** Peserta Tentatif/Fix milik AE, 3 bulan terakhir (terlama dulu). */
  bulanan: { label: string[]; ten: number[]; fix: number[] };
}

export interface MarketingActivityResponse {
  data: AERow[];
  /** Target daily per AE per hari. */
  targetHarian: number;
  /** Total daily 9 AE per tanggal, 30 hari terakhir. */
  tren: { tanggal: string; val: number }[];
}

export const getMarketingActivityLengkap = () =>
  apiGetResponse<MarketingActivityResponse>(
    "/api/dashboard/marketing-activity",
    undefined,
    "Gagal mengambil data marketing activity",
  );

interface PerusahaanRef {
  noInduk: string;
  company: string | null;
  jenisInstansi: string;
}

export interface PesertaAE {
  id: number;
  nama: string;
  /** Null bila instansinya tidak ada di master; pakai `instansi`. */
  perusahaan: PerusahaanRef | null;
  instansi: string | null;
  noJadwal: string;
  kodePelatihan: string | null;
  tglMulai: string | null;
  tglSelesai: string | null;
}

export interface DailyAE {
  id: string;
  createdAt: string;
  nama: string | null;
  kontak: string | null;
  kategori: string | null;
  keterangan: string | null;
  perusahaanId: string;
  perusahaan: string | null;
  tabPerusahaan: PerusahaanRef | null;
}

/** Peserta di balik angka Fix/Ten satu AE, bulan berjalan. */
export const getPesertaAE = (pegawaiId: string, status: "FIX" | "TENTATIF") =>
  apiGetResponse<{ data: PesertaAE[] }>(
    "/api/dashboard/marketing-activity/peserta",
    { pegawaiId, status },
    "Gagal mengambil rincian peserta.",
  ).then((r) => r.data);

/** Daily di balik angka Aktivitas Harian satu AE. Butuh izin rekap_daily. */
export const getDailyAE = (pegawaiId: string, dari: string, sampai: string) =>
  apiGetResponse<{ data: DailyAE[] }>(
    "/api/dashboard/marketing-activity/daily",
    { pegawaiId, dari, sampai },
    "Gagal mengambil rincian daily.",
  ).then((r) => r.data);

export interface AttendanceItem {
  initial: string;
  name: string;
  divisi: string;
  status: "Masuk" | "Sakit" | "Izin";
}

export interface PieItem {
  name: string;
  value: number;
  color: string;
}

/** Cuti/izin/sakit yang sudah disetujui dan belum lewat, termasuk yang belum mulai. */
export interface CutiMendatang {
  id: string;
  nama: string;
  jenis: "CUTI" | "IZIN" | "SAKIT";
  tanggalMulai: string;
  tanggalSelesai: string;
}

export interface KehadiranData {
  attendanceData: AttendanceItem[];
  pieData: PieItem[];
  total: number;
  cutiMendatang: CutiMendatang[];
}

// ─── API ───

export async function getMarketingActivity(): Promise<AERow[]> {
  const res = await fetchWithAuth(
    `${API_URL}/api/dashboard/marketing-activity`,
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil data marketing activity");
  return data.data;
}

export async function getKehadiran(): Promise<KehadiranData> {
  const res = await fetchWithAuth(`${API_URL}/api/dashboard/kehadiran`);
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil data kehadiran");
  return data.data;
}

export interface MonthRow {
  bulan: string;
  values: (number | null)[];
  totalFix: number;
}

export async function getJadwalFix(quarter: string): Promise<MonthRow[]> {
  const res = await fetchWithAuth(
    `${API_URL}/api/dashboard/jadwal-fix?quarter=${quarter}`,
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil data jadwal fix");
  return data.data;
}

export interface ScheduleDay {
  day:
    | "senin"
    | "selasa"
    | "rabu"
    | "kamis"
    | "jumat"
    | "sabtu"
    | "minggu";
  tanggal: number;
  code: string;
  category: "WM" | "CSR" | "TSM" | "EPM";
  tipe: "ENV" | "CSR" | "TSM" | "EPM" | "publik" | "inhouse";
}

export interface TrainingRow {
  judul: string;
  noJadwal: string;
  jenis: string;
  status: string;
  isHot: boolean;
  judulLengkap: string;
  metode: string;
  lokasi: string;
  lokasiType: "hybrid" | "online" | "hotel";
  lokasiDetail: string;
  biaya: number;
  ten: number;
  fix: number;
  /** Bagian dari ten/fix yang ujian-nya "Refresh & Ujian". */
  tenRefUji: number;
  fixRefUji: number;
  peserta: number;
  trainers: string[];
  tglMulai: string | null;
  tglSelesai: string | null;
  days: ScheduleDay[];
}

export interface KalenderParams {
  bulan?: number;
  tahun?: number;
  search?: string;
}

export async function getKalenderTraining(
  params: KalenderParams = {},
): Promise<{ data: TrainingRow[]; total: number }> {
  const query = new URLSearchParams();
  if (params.bulan) query.set("bulan", String(params.bulan));
  if (params.tahun) query.set("tahun", String(params.tahun));
  if (params.search) query.set("search", params.search);

  const res = await fetchWithAuth(
    `${API_URL}/api/dashboard/kalender-training?${query}`,
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil kalender training");
  return { data: data.data, total: data.total };
}

/** Toggle prioritas jadwal. Backend hanya mengizinkan SUPER_ADMIN dan ADMIN. */
export async function setPrioritasJadwal(
  noJadwal: string,
  isHot: boolean,
): Promise<void> {
  const res = await fetchWithAuth(
    `${API_URL}/api/dashboard/kalender-training/${encodeURIComponent(noJadwal)}/prioritas`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isHot }),
    },
  );
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Gagal mengubah prioritas");
  }
}

export interface FlyerJadwalItem {
  noJadwal: string;
  kode: string;
  judul: string;
  /** yyyy-mm-dd, kalender WIB. */
  tglMulai: string;
  tglSelesai: string | null;
  tglUji: string | null;
  metode: string;
  kota: string;
  jenis: string;
}

export interface FlyerJadwalResponse {
  data: FlyerJadwalItem[];
  periode: { dari: string; sampai: string };
  kontak: { nama: string; phone: string };
}

/** Jadwal untuk flyer: sumber sama dengan kalender bulanan, hari ini s.d. akhir bulan depan. */
export const getFlyerJadwal = () =>
  apiGetResponse<FlyerJadwalResponse>("/api/dashboard/flyer-jadwal", undefined, "Gagal mengambil data flyer.");

export interface JadwalTahunanItem {
  kode: string;
  judul: string;
  online: number;
  offline: number;
  biayaUji: number;
  /** 12 bulan; tiap bulan daftar jadwal, mis. { tanggal: "11-13", lokasi: "CKR" }. */
  bulan: { tanggal: string; lokasi: string }[][];
}

export interface JadwalTahunanResponse {
  tahun: number;
  kelompok: { kode: string; nama: string; items: JadwalTahunanItem[] }[];
  byRequest: { kode: string; judul: string }[];
  /** User yang login, untuk kolom WA/Phone dan e-mail. */
  kontak: { nama: string; phone: string; email: string };
}

/** Jadwal pelatihan setahun (matriks judul × bulan). Tanpa `tahun` = tahun depan. */
export const getJadwalTahunan = (tahun?: number) =>
  apiGetResponse<JadwalTahunanResponse>(
    "/api/dashboard/jadwal-tahunan",
    { tahun },
    "Gagal mengambil jadwal tahunan.",
  );

export interface PesertaBulananItem {
  /** "Jan" … "Des". */
  bulan: string;
  nomorBulan: number;
  tentatif: number;
  fix: number;
}

export interface PesertaBulananResponse {
  tahun: number;
  data: PesertaBulananItem[];
  total: { tentatif: number; fix: number };
}

/**
 * Jumlah peserta Tentatif dan Fix per bulan, hanya jadwal publik
 * (reguler + refreshment). Tanpa `tahun` = tahun berjalan.
 */
export const getPesertaBulanan = (tahun?: number) =>
  apiGetResponse<PesertaBulananResponse>(
    "/api/dashboard/peserta-bulanan",
    { tahun },
    "Gagal mengambil jumlah peserta per bulan.",
  );

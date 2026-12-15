// services/perusahaan.service.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL;

import { fetchWithAuth } from "./login.service";

export interface PerusahaanOption {
  noInduk: string;
  company: string | null;
  /**
   * Kode owner ENV perusahaan (dua huruf, mis. "SL"), diturunkan backend dari
   * TabPerusahaan.acc. Dipakai mengisi Own Env peserta otomatis. Endpoint
   * public tidak mengirimnya.
   */
  ownEnv?: string | null;
}

export async function getListPerusahaan(
  search?: string,
): Promise<PerusahaanOption[]> {
  const query = new URLSearchParams();
  if (search) query.append("search", search);

  const res = await fetchWithAuth(
    `${API_URL}/api/training/perusahaan?${query.toString()}`,
    { method: "GET" },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Gagal mengambil data perusahaan");
  }

  return data.data;
}

// Versi PUBLIC (tanpa auth) — dipakai dropdown perusahaan di halaman public
// seperti /biodata/[id] (form isi biodata peserta, tanpa login). Endpoint
// backend: GET /api/public/perusahaan (searchPerusahaanPublic).
export async function getListPerusahaanPublic(
  search: string,
): Promise<PerusahaanOption[]> {
  const query = new URLSearchParams();
  if (search) query.append("search", search);

  const res = await fetch(
    `${API_URL}/api/public/perusahaan?${query.toString()}`,
    { method: "GET" },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Gagal mengambil daftar perusahaan");
  }

  return data.data;
}

// services/judul-training.service.ts — tambahkan di bawah

export interface JudulTrainingOption {
  kode: string;
  judulTraining: string;
  tipe: string;
}

export async function getJudulTrainingOptions(): Promise<
  JudulTrainingOption[]
> {
  const res = await fetchWithAuth(
    `${API_URL}/api/training/judul-training/list`,
    { method: "GET" },
  );

  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil opsi judul training");

  return data.data;
}

export interface TrainerOption {
  kode: string;
  nama: string;
}

export async function getTrainerOptions(): Promise<TrainerOption[]> {
  const res = await fetchWithAuth(`${API_URL}/api/training/trainer/list`, {
    method: "GET",
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal mengambil opsi trainer");

  return data.data;
}

/** Marketing aktif, untuk dropdown Acc. Executive peserta. */
export interface AccExecutiveOption {
  id: string;
  nama: string;
  userData: string | null;
  jabatan: string | null;
}

export async function getAccExecutiveOptions(): Promise<AccExecutiveOption[]> {
  const res = await fetchWithAuth(`${API_URL}/api/input/acc-executive/list`, {
    method: "GET",
  });

  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Gagal mengambil opsi Acc. Executive");

  return data.data;
}

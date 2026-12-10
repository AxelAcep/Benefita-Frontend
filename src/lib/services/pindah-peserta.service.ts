import { apiGet, apiPost } from "@/lib/api/client";
import type { HasilPindah, PindahPesertaRequest, RencanaPindah } from "@/lib/types/pindah-peserta";

const path = (noJadwal: string) => `/api/input/jadwal/${encodeURIComponent(noJadwal)}/pindah-peserta`;
export const getRencanaPindah = (noJadwal: string) =>
  apiGet<RencanaPindah>(path(noJadwal), undefined, "Gagal memuat jadwal tujuan.");
export const pindahPeserta = (noJadwal: string, payload: PindahPesertaRequest) =>
  apiPost<HasilPindah>(path(noJadwal), payload, "Gagal memindahkan peserta.");

import { apiGetResponse } from "@/lib/api/client";

export type JenisInstansi =
  | "PERUSAHAAN"
  | "RUMAH_SAKIT"
  | "PEMDA"
  | "INSTANSI_DAERAH"
  | "SEKOLAH";

export interface DatabaseSuggestion {
  id: string;
  nama: string;
  jenisInstansi: JenisInstansi;
}

export async function searchDatabaseSuggestions(search: string, signal: AbortSignal) {
  const response = await apiGetResponse<{ data: DatabaseSuggestion[] }>(
    "/api/database/perusahaan/suggestions",
    { search },
    "Gagal mencari database.",
    signal,
  );
  return response.data;
}

import { apiDelete, apiGet, apiPostForm } from "@/lib/api/client";

/**
 * Jadwal tahunan dan flyer bulanan yang diunggah admin. Backend tidak
 * menyimpannya di tabel: nama berkasnya yang membawa jenis dan periodenya.
 */
export interface MateriItem {
  nama: string;
  url: string;
  jenis: "jadwal-tahunan" | "flyer";
  tahun: number;
  /** Hanya terisi untuk flyer. */
  bulan: number | null;
  ukuran: number;
  diunggah: string;
}

export async function getMateri(): Promise<MateriItem[]> {
  const res = await apiGet<{ data: MateriItem[] }>(
    "/materi",
    undefined,
    "Gagal memuat daftar materi.",
  );
  return res.data ?? [];
}

export async function uploadMateri(input: {
  file: File;
  jenis: "jadwal-tahunan" | "flyer";
  tahun: number;
  bulan?: number;
}): Promise<void> {
  const form = new FormData();
  form.append("file", input.file);
  form.append("jenis", input.jenis);
  form.append("tahun", String(input.tahun));
  if (input.jenis === "flyer") form.append("bulan", String(input.bulan ?? ""));
  await apiPostForm<unknown>("/materi", form, "Gagal mengunggah berkas.");
}

export async function hapusMateri(nama: string): Promise<void> {
  await apiDelete(`/materi/${encodeURIComponent(nama)}`, "Gagal menghapus berkas.");
}

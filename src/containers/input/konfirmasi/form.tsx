"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { angkaRibuan, hanyaDigit, tanggalInputWib } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SelectInput, TextInput, TextArea } from "@/components/base/form-field";
import type { PesertaTraining } from "@/lib/services/input.service";
import { UnduhSuratKonfirmasi } from "./surat-konfirmasi";
import { PilihPesertaLain } from "../components/pilih-peserta-lain";
import type { Konfirmasi, UpdateKonfirmasiRequest } from "@/lib/types/konfirmasi";

const schema = z.object({
  metode: z.string().trim().min(1, "Pilih metode."),
  lokasiTraining: z.string().trim().max(2000),
  alamatLokasi: z.string().trim().max(2000),
  kotaTraining: z.string().trim().max(2000),
  tanggalPelatihan: z.union([z.literal(""), z.iso.date()]),
  kepada: z.string().trim(),
  jabatan: z.string().trim(),
  kontak: z.string().trim(),
  biaya: z.string().trim().regex(/^\d*$/, "Isi angka rupiah tanpa titik."),
  diskon: z.string().trim().regex(/^\d*$/, "Isi angka rupiah tanpa titik."),
  cashback: z.string().trim().regex(/^\d*$/, "Isi angka rupiah tanpa titik."),
  file: z.custom<FileList>().optional(),
});

export function KonfirmasiForm({ peserta, konfirmasi, simpan }: {
  peserta: PesertaTraining;
  konfirmasi: Konfirmasi | null;
  simpan: (values: UpdateKonfirmasiRequest) => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pesertaLainIds, setPesertaLainIds] = useState<number[]>([]);
  const metode = konfirmasi?.metode || peserta.metode || peserta.jadwalTraining.metode || "Offline";
  const pilihan = [...new Set(["Offline", "Online", metode])];
  const lokasiJadwal = peserta.jadwalTraining.lokasiDetail?.trim() || "";
  const kotaJadwal = peserta.jadwalTraining.kota?.trim() || "";
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      metode,
      lokasiTraining: konfirmasi ? konfirmasi.lokasiTraining ?? "" : lokasiJadwal.toLowerCase() === kotaJadwal.toLowerCase() ? "" : lokasiJadwal,
      alamatLokasi: konfirmasi?.alamatLokasi ?? "",
      kotaTraining: konfirmasi ? konfirmasi.kotaTraining ?? "" : kotaJadwal,
      tanggalPelatihan: tanggalInputWib(konfirmasi?.tanggalPelatihan ?? peserta.jadwalTraining.tglMulai),
      kepada: konfirmasi?.kepada ?? "Pimpinan",
      jabatan: konfirmasi?.jabatan ?? peserta.jabatan ?? "",
      kontak: konfirmasi?.kontak ?? peserta.noTelp ?? "",
      biaya: String(peserta.biaya ?? peserta.jadwalTraining.biaya ?? ""),
      diskon: String(peserta.diskon ?? 0),
      cashback: String(peserta.cashback ?? 0),
    },
  });
  const fileUrl = konfirmasi?.filePath
    ? `${process.env.NEXT_PUBLIC_API_URL}/${konfirmasi.filePath.replace(/\\/g, "/").replace(/^\/+/, "")}`
    : null;

  async function submit({ file, ...values }: z.infer<typeof schema>) {
    setError(null);
    try {
      await simpan({
        metode: values.metode,
        lokasiTraining: values.lokasiTraining,
        alamatLokasi: values.alamatLokasi,
        kotaTraining: values.kotaTraining,
        tanggalPelatihan: values.tanggalPelatihan || undefined,
        kepada: values.kepada || undefined,
        jabatan: values.jabatan || undefined,
        kontak: values.kontak || undefined,
        biaya: values.biaya === "" ? undefined : Number(values.biaya),
        diskon: values.diskon === "" ? undefined : Number(values.diskon),
        cashback: values.cashback === "" ? undefined : Number(values.cashback),
        file: file?.[0],
        pesertaLainIds: konfirmasi ? undefined : pesertaLainIds,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan konfirmasi.");
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <fieldset disabled={isSubmitting} className="grid gap-4 sm:grid-cols-2">
        <SelectInput label="Metode" opsi={pilihan.map((value) => ({ label: value, value }))} {...register("metode")} error={errors.metode?.message} />
        <TextInput label="Tanggal Pelatihan" type="date" optional {...register("tanggalPelatihan")} error={errors.tanggalPelatihan?.message} />
        <TextInput label="Lokasi Training" placeholder="Nama hotel, gedung, atau tempat pelatihan" optional {...register("lokasiTraining")} error={errors.lokasiTraining?.message} />
        <TextInput label="Kota Training" placeholder="Contoh: Jakarta" optional {...register("kotaTraining")} error={errors.kotaTraining?.message} />
        <div className="sm:col-span-2">
          <TextArea label="Alamat Lokasi" placeholder="Alamat lengkap lokasi training" optional {...register("alamatLokasi")} error={errors.alamatLokasi?.message} />
        </div>
        <TextInput label="Kepada" optional {...register("kepada")} />
        <TextInput label="Jabatan" optional {...register("jabatan")} />
        <TextInput label="Kontak" optional {...register("kontak")} />
        <TextInput label="Lampiran" type="file" optional {...register("file")} />
      </fieldset>
      <fieldset disabled={isSubmitting} className="rounded-xl border border-zinc-200 p-4">
        <legend className="px-1 text-xs font-semibold text-zinc-600">Harga (diteruskan ke Invoice)</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Controller name="biaya" control={control} render={({ field }) => (
            <TextInput label="Biaya per Peserta (Rp)" inputMode="numeric" name={field.name} ref={field.ref} onBlur={field.onBlur}
              value={angkaRibuan(field.value)} onChange={(e) => field.onChange(hanyaDigit(e.target.value))} error={errors.biaya?.message} />
          )} />
          <Controller name="diskon" control={control} render={({ field }) => (
            <TextInput label="Diskon (Rp)" inputMode="numeric" name={field.name} ref={field.ref} onBlur={field.onBlur}
              value={angkaRibuan(field.value)} onChange={(e) => field.onChange(hanyaDigit(e.target.value))} error={errors.diskon?.message} />
          )} />
          <Controller name="cashback" control={control} render={({ field }) => (
            <TextInput label="Cashback (Rp)" inputMode="numeric" name={field.name} ref={field.ref} onBlur={field.onBlur}
              value={angkaRibuan(field.value)} onChange={(e) => field.onChange(hanyaDigit(e.target.value))} error={errors.cashback?.message} />
          )} />
        </div>
        <p className="mt-2 text-xs text-zinc-500">Diisi AE. Biaya dan diskon otomatis dipakai saat Finance membuat invoice peserta ini.</p>
      </fieldset>
      {!konfirmasi && (
        <PilihPesertaLain
          noJadwal={peserta.jadwalTraining.noJadwal}
          utamaId={peserta.id}
          value={pesertaLainIds}
          onChange={(ids) => setPesertaLainIds(ids)}
          disabled={isSubmitting}
          alasanTerkunci={(p) => (p.pegawaiKonfirmasi || p.konfirmasiOleh ? "Sudah dikonfirmasi." : null)}
        />
      )}
      {fileUrl && <a href={fileUrl} target="_blank" rel="noreferrer" className="block text-sm font-medium text-emerald-700 underline">Lihat lampiran tersimpan</a>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={isSubmitting} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {isSubmitting ? "Menyimpan..." : "Simpan Konfirmasi"}
        </button>
        {konfirmasi && <UnduhSuratKonfirmasi konfirmasiId={konfirmasi.id} />}
      </div>
    </form>
  );
}

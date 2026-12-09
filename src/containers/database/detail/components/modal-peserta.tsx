"use client";

import React, { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Smartphone } from "lucide-react";
import BaseModal from "@/components/base/base-modal";
import { getPesertaLengkapDetail } from "@/lib/services/perusahaan-peserta.service";
import type { PesertaLengkapDetail } from "@/lib/types/perusahaan-peserta";

const tanggal = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : null;

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] text-zinc-400">{label}</dt>
      <dd className="mt-0.5 text-xs font-medium text-zinc-700 break-words">{children || <span className="text-zinc-300">–</span>}</dd>
    </div>
  );
}

function Kontak({ icon: Icon, label, value, href }: { icon: typeof Phone; label: string; value: string | null | undefined; href?: string }) {
  const isi = value?.trim();
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50/60 px-3 py-2.5">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
        <Icon className="h-3.5 w-3.5 text-emerald-600" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-zinc-400">{label}</p>
        {isi ? (
          href ? <a href={href} className="text-xs font-medium text-emerald-700 hover:underline break-all">{isi}</a>
            : <p className="text-xs font-medium text-zinc-700 break-words">{isi}</p>
        ) : <p className="text-xs text-zinc-300">–</p>}
      </div>
    </div>
  );
}

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">{judul}</h3>
      {children}
    </section>
  );
}

export default function ModalPeserta({ noInduk, id, onClose }: { noInduk: string; id: number | null; onClose: () => void }) {
  const [data, setData] = useState<PesertaLengkapDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id === null) return;
    let batal = false;
    setData(null);
    setError(null);
    getPesertaLengkapDetail(noInduk, id)
      .then((res) => { if (!batal) setData(res); })
      .catch((err: unknown) => { if (!batal) setError(err instanceof Error ? err.message : "Gagal mengambil detail peserta."); });
    return () => { batal = true; };
  }, [noInduk, id]);

  const p = data?.peserta;
  const j = data?.jadwal;
  const periodeJadwal = j?.tglMulai
    ? [tanggal(j.tglMulai), j.tglSelesai && j.tglSelesai !== j.tglMulai ? tanggal(j.tglSelesai) : null].filter(Boolean).join(" – ")
    : null;

  return (
    <BaseModal open={id !== null} onClose={onClose} ukuran="lg" judul={data?.nama ?? "Detail Peserta"}
      deskripsi={data ? [data.jabatan, p?.dep].filter(Boolean).join(" · ") || undefined : undefined}>
      {error ? (
        <p role="alert" className="py-8 text-center text-sm text-red-600">{error}</p>
      ) : !data ? (
        <p className="py-8 text-center text-xs text-zinc-400" aria-busy="true">Memuat detail peserta…</p>
      ) : (
        <div className="space-y-6">
          <Bagian judul="Kontak">
            {p ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <Kontak icon={Smartphone} label="No. HP" value={p.noHp} href={p.noHp ? `tel:${p.noHp.replace(/[^\d+]/g, "")}` : undefined} />
                <Kontak icon={Phone} label="No. Telp" value={p.noTelp} href={p.noTelp ? `tel:${p.noTelp.replace(/[^\d+]/g, "")}` : undefined} />
                <Kontak icon={Mail} label="Email" value={p.email} href={p.email ? `mailto:${p.email.trim()}` : undefined} />
                <Kontak icon={MapPin} label="Alamat" value={p.alamat} />
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-zinc-200 px-3 py-3 text-xs text-zinc-400">
                Data kontak tidak tersedia. Sertifikat ini berasal dari data lama yang tidak terhubung ke pendaftaran peserta.
              </p>
            )}
          </Bagian>

          {p && (
            <Bagian judul="Data Pribadi">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                <Info label="Tempat, Tanggal Lahir">{[p.tempatLahir, tanggal(p.tanggalLahir)].filter(Boolean).join(", ")}</Info>
                <Info label="Jenis Kelamin">{p.jenisKelamin || p.gender}</Info>
                <Info label="Status Karyawan">{data.statusKaryawan}</Info>
                <Info label="Alamat Kirim Sertifikat">{p.alamatPengirimanSertifikat}</Info>
                {p.catatan && <Info label="Catatan">{p.catatan}</Info>}
              </dl>
            </Bagian>
          )}

          <Bagian judul="Pelatihan">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-3">
                <Info label="Judul">{j?.judulLengkap ?? data.kodePelatihan}</Info>
              </div>
              <Info label="Kode">{data.kodePelatihan}</Info>
              <Info label="No. Jadwal">{data.noJadwal}</Info>
              <Info label="Periode">{periodeJadwal || data.tanggalPelatihan || data.periodePelatihan}</Info>
              <Info label="Metode / Kota">{[j?.metode, j?.kota].filter(Boolean).join(" · ")}</Info>
              <Info label="No. Sertifikat">{data.noSertifikat}</Info>
              <Info label="No. Registrasi">{data.noReg}</Info>
              {data.ujian && <Info label="Ujian">{data.ujian}</Info>}
            </dl>
          </Bagian>
        </div>
      )}
    </BaseModal>
  );
}

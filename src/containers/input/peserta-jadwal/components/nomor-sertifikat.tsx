"use client";

import { useEffect, useState } from "react";
import { getNomorSertifikat, type NomorSertifikat } from "@/lib/services/input.service";

/**
 * Nomor sertifikat yang akan terbit, di kaki modal Peserta Final. Nomor
 * pastinya ditetapkan backend saat disimpan dan disebut lagi di notifikasi.
 */
export default function NomorSertifikatInfo({ pesertaId, ujian }: { pesertaId: number; ujian: string }) {
  const [info, setInfo] = useState<NomorSertifikat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    setInfo(null);
    setError(null);
    getNomorSertifikat(String(pesertaId), ujian)
      .then((r) => !batal && setInfo(r))
      .catch((e) => !batal && setError(e instanceof Error ? e.message : "Gagal mengambil nomor sertifikat."));
    return () => {
      batal = true;
    };
  }, [pesertaId, ujian]);

  return (
    <p role="status" className="mr-auto min-w-0 text-[11px] text-zinc-500">
      {error ? (
        <span className="text-red-500">{error}</span>
      ) : !info ? (
        "Menyiapkan nomor sertifikat..."
      ) : info.nomor ? (
        <>
          {info.sudahAda ? "Nomor Sertifikat" : "Akan terbentuk Nomor Sertifikat"}{" "}
          <span className="whitespace-nowrap font-semibold text-emerald-700">{info.nomor}</span>
        </>
      ) : (
        info.alasan
      )}
    </p>
  );
}

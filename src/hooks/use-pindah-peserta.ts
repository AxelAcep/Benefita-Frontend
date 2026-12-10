"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getRencanaPindah, pindahPeserta } from "@/lib/services/pindah-peserta.service";
import type { RencanaPindah } from "@/lib/types/pindah-peserta";

export function usePindahPeserta(noJadwal: string, aktif = true) {
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([noJadwal, revision]);
  const [result, setResult] = useState<{ key: string; data: RencanaPindah | null; error: string | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [perluMuatUlang, setPerluMuatUlang] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    if (!aktif) return;
    let current = true;
    getRencanaPindah(noJadwal).then(
      (data) => { if (current) setResult({ key, data, error: null }); },
      (error: unknown) => { if (current) setResult({ key, data: null, error: error instanceof Error ? error.message : "Gagal memuat jadwal tujuan." }); },
    );
    return () => { current = false; };
  }, [noJadwal, key, aktif]);

  const current = aktif && result?.key === key ? result : null;
  function muatUlang() {
    setSaveError(null);
    setPerluMuatUlang(false);
    setRevision((n) => n + 1);
  }
  async function simpan(pesertaIds: number[], semua: boolean) {
    const tujuan = current?.data?.tujuan;
    if (!tujuan || pending.current || perluMuatUlang || !pesertaIds.length) return null;
    pending.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      return await pindahPeserta(noJadwal, {
        pesertaIds, semua, tujuanNoJadwal: tujuan.noJadwal, tujuanTanggal: tujuan.tglMulai,
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Gagal memindahkan peserta.");
      setPerluMuatUlang(error instanceof ApiError && error.status === 409);
      return null;
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  return { data: current?.data ?? null, error: current?.error ?? null, loading: aktif && !current, saving, saveError, perluMuatUlang, muatUlang, simpan };
}

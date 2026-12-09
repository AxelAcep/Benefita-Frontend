"use client";

import { useEffect, useState } from "react";
import { useRekapPengiriman } from "@/hooks/use-invoice-pelatihan";
import { simpanPengiriman } from "@/lib/services/invoice-pelatihan.service";
import type { PengirimanPayload, RekapPengirimanItem } from "@/lib/types/invoice-pelatihan";

interface NotifState {
  message: string;
  type: "success" | "error";
  key: number;
}

export function useBupotPajakManage() {
  const r = useRekapPengiriman();
  const [bulan, setBulan] = useState("");
  const [cari, setCari] = useState("");
  const [terpilih, setTerpilih] = useState<RekapPengirimanItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [notif, setNotif] = useState<NotifState | null>(null);

  const { setSearch } = r;
  useEffect(() => {
    const t = setTimeout(() => setSearch(cari.trim()), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cari]);

  async function simpan(payload: PengirimanPayload) {
    if (!terpilih) return;
    setSaving(true);
    try {
      await simpanPengiriman(terpilih.id, payload);
      setTerpilih(null);
      setNotif({ message: "Data pengiriman berhasil disimpan.", type: "success", key: Date.now() });
      await r.refetch();
    } catch (err) {
      setNotif({ message: err instanceof Error ? err.message : "Gagal menyimpan data pengiriman.", type: "error", key: Date.now() });
    } finally {
      setSaving(false);
    }
  }

  return {
    ...r,
    bulan,
    setBulan,
    applyFilters: () => r.setFilter("bulan", bulan),
    cari,
    setCari,
    terpilih,
    setTerpilih,
    saving,
    simpan,
    notif,
    setNotif,
  };
}

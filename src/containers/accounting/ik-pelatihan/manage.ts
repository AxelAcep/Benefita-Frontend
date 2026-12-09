"use client";

import { useEffect, useState } from "react";
import { useInvoicePelatihan } from "@/hooks/use-invoice-pelatihan";

/** Filter Bulan + Status Bayar baru dikirim saat Terapkan; pencarian langsung (debounce). */
export function useIKPelatihanManage() {
  const r = useInvoicePelatihan();
  const [bulan, setBulan] = useState("");
  const [statusBayar, setStatusBayar] = useState("");
  const [cari, setCari] = useState("");

  const { setSearch } = r;
  useEffect(() => {
    const t = setTimeout(() => setSearch(cari.trim()), 400);
    return () => clearTimeout(t);
    // setSearch dibuat ulang tiap render; cukup bereaksi pada teks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cari]);

  function applyFilters() {
    r.setFilter("bulan", bulan);
    r.setFilter("statusBayar", statusBayar);
  }

  return { ...r, bulan, setBulan, statusBayar, setStatusBayar, cari, setCari, applyFilters };
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePindahPeserta } from "@/hooks/use-pindah-peserta";

export function usePindahPesertaManage(noJadwal: string, limit: number) {
  const m = usePindahPeserta(noJadwal);
  const [selected, setSelected] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = search.trim().toLocaleLowerCase("id-ID");
  const filtered = (m.data?.peserta ?? []).filter((p) =>
    `${p.nama} ${p.perusahaan?.company ?? ""}`.toLocaleLowerCase("id-ID").includes(query),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * limit, currentPage * limit);
  function reload() {
    setOpen(false);
    setSelected([]);
    m.muatUlang();
  }
  async function confirm() {
    const result = await m.simpan(selected, false);
    if (!result) return;
    toast.success(`${result.jumlah} peserta tentatif berhasil dipindahkan ke jadwal ${result.tujuan.noJadwal}.`);
    reload();
  }
  return {
    ...m, rows, selected, open, setOpen, search, currentPage, totalPages, total: filtered.length, setPage, reload, confirm,
    changeSearch(value: string) { setSearch(value); setPage(1); },
    toggle(id: number) { setSelected((ids) => ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id]); },
  };
}

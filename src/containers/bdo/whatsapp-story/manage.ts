"use client";

import { useState } from "react";
import { DATA_CONTOH } from "./data";


export function useWhatsappStoryManage(pageSize: number) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();

  const filtered = DATA_CONTOH.filter(({ judulTraining, tanggalPelatihan }) =>
    [judulTraining, tanggalPelatihan].some((value) => value.toLowerCase().includes(query)),
  );
  const start = (page - 1) * pageSize;

  return {
    page,
    setPage,
    search,
    changeSearch(value: string) {
      setSearch(value);
      setPage(1);
    },
    pageSize,
    data: filtered.slice(start, start + pageSize),
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
  };
}

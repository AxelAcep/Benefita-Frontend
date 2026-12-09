"use client";
import { useState } from "react";
import { usePengirimanBrosur } from "@/hooks/use-bdo-laporan";

export function usePengirimanBrosurManage(pageSize: number) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const result = usePengirimanBrosur(page, pageSize, search);
  return {
    ...result, total: result.pagination.total, totalPages: result.pagination.totalPages,
    page, pageSize, search, setPage,
    changeSearch(value: string) { setSearch(value); setPage(1); },
  };
}

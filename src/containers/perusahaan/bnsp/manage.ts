import { useState } from "react";
import { usePerusahaanBnsp } from "@/hooks/use-perusahaan-bnsp";



export function usePerusahaanBnspManage(pageSize: number) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const result = usePerusahaanBnsp(page, search, pageSize);
  const offset = (page - 1) * pageSize;

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return {
    search,
    changeSearch,
    page,
    setPage,
    limit: pageSize,
    offset,
    total: result.total,
    totalPages: result.totalPages,
    rows: result.data,
    loading: result.loading,
    error: result.error,
  };
}

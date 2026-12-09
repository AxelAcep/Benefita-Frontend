import { useState } from "react";
import { usePerusahaanByAlamat } from "@/hooks/use-perusahaan-by-alamat";

export function usePerusahaanByAlamatManage(pageSize: number) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const result = usePerusahaanByAlamat(page, search, pageSize);

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return {
    ...result,
    search,
    page,
    setPage,
    handleSearch,
  };
}

import { useState } from "react";
import { usePerusahaanJabatanTeknis } from "@/hooks/use-perusahaan-jabatan-teknis";

export function usePerusahaanJabatanTeknisManage(pageSize: number) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const result = usePerusahaanJabatanTeknis(currentPage, search, pageSize);
  function changeSearch(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }
  return {
    ...result, search, changeSearch, currentPage, setCurrentPage, PAGE_SIZE: pageSize,
    paginated: result.data, totalPages: result.pagination.totalPages, total: result.pagination.total,
  };
}

import { useState } from "react";
import { DATA_CONTOH } from "./data-contoh";

export function usePerusahaanProper2kaliBiruManage(pageSize: number) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBDO, setSelectedBDO] = useState("");
  const [appliedBDO, setAppliedBDO] = useState("");



  const handleTerapkan = () => {
    setAppliedBDO(selectedBDO);
    setCurrentPage(1);
  };

  const filtered = appliedBDO
    ? DATA_CONTOH.filter((d) => {
        const matchBDO = d.bdo === appliedBDO;
        const matchSearch =
          d.perusahaan.toLowerCase().includes(search.toLowerCase()) ||
          d.noInduk.toLowerCase().includes(search.toLowerCase());
        return matchBDO && matchSearch;
      })
    : [];

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const hasApplied = appliedBDO !== "";

  function changeSearch(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }

  return {
    search,
    changeSearch,
    currentPage,
    setCurrentPage,
    paginated,
    totalPages,
    PAGE_SIZE: pageSize,
    selectedBDO,
    appliedBDO,
    setSelectedBDO,
    hasApplied,
    handleTerapkan,
    total: filtered.length,
  };
}

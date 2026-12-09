import { useCallback, useEffect, useState } from "react";
import {
  getPesertaUjiList,
  updatePesertaUjiChecklist,
} from "@/lib/services/peserta-uji.service";
import type { ChecklistField, PesertaUji } from "@/lib/types/peserta-uji";

/** Bentuk paginasi yang dipakai halaman. */
interface Paginasi {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const PAGE_SIZE = 10;

export function usePesertaUji(limit = PAGE_SIZE) {
  const [data, setData] = useState<PesertaUji[]>([]);
  const [pagination, setPagination] = useState<Paginasi>({
    total: 0,
    page: 1,
    limit,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [tanggal, setTanggal] = useState("");

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPesertaUjiList({
        page,
        limit,
        search: search || undefined,
        tanggal: tanggal || undefined,
      });
      setData(res.data);
      setPagination({
        total: res.total,
        page: res.page,
        limit: res.limit,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, tanggal]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleTanggal = useCallback((value: string) => {
    setTanggal(value);
    setPage(1);
  }, []);

  // Optimistic toggle: update UI dulu, baru sync ke server. Kalau gagal, revert.
  const toggleChecklist = useCallback(
    async (id: number, field: ChecklistField, value: boolean) => {
      setData((prev) =>
        prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
      );
      try {
        const updated = await updatePesertaUjiChecklist(id, {
          [field]: value,
        });
        setData((prev) =>
          prev.map((row) => (row.id === id ? updated : row)),
        );
      } catch (err) {
        // revert
        setData((prev) =>
          prev.map((row) =>
            row.id === id ? { ...row, [field]: !value } : row,
          ),
        );
        throw err;
      }
    },
    [],
  );

  return {
    data,
    pagination,
    loading,
    error,
    page,
    search,
    tanggal,
    setPage,
    handleSearch,
    handleTanggal,
    toggleChecklist,
    refetch: fetch,
  };
}

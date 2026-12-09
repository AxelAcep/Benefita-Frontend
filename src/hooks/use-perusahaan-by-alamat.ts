import { useEffect, useState } from "react";
import { getPerusahaanByAlamatList } from "@/lib/services/perusahaan.service";
import type {
  PerusahaanByAlamatItem,
  PerusahaanByAlamatPagination,
} from "@/lib/types/perusahaan-berdasarkan-alamat";



export function usePerusahaanByAlamat(
  page: number,
  search: string, limit: number) {
  const [data, setData] = useState<PerusahaanByAlamatItem[]>([]);
  const [pagination, setPagination] = useState<PerusahaanByAlamatPagination>({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: limit,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError(null);
    getPerusahaanByAlamatList({ page, limit, search })
      .then((result) => {
        if (batal) return;
        setData(result.data);
        setPagination(result.pagination);
      })
      .catch((err: unknown) => {
        if (batal) return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [limit, page, search]);

  return { data, pagination, loading, error };
}

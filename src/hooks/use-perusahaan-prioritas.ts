import { useEffect, useState } from "react";
import { getPerusahaanPrioritasList } from "@/lib/services/perusahaan.service";
import type {
  PerusahaanPrioritasItem,
  PerusahaanPrioritasPagination,
} from "@/lib/types/perusahaan-prioritas";



export function usePerusahaanPrioritas(
  page: number,
  search: string,
  prioritasMa: string,
  prioritasAe: string, limit: number) {
  const [data, setData] = useState<PerusahaanPrioritasItem[]>([]);
  const [pagination, setPagination] = useState<PerusahaanPrioritasPagination>({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: limit,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prioritasMa && !prioritasAe) {
      setLoading(false);
      setError(null);
      return;
    }

    let batal = false;
    setLoading(true);
    setError(null);
    getPerusahaanPrioritasList({ page, limit, search, prioritasMa, prioritasAe })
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
  }, [limit, page, search, prioritasMa, prioritasAe]);

  return { data, pagination, loading, error };
}

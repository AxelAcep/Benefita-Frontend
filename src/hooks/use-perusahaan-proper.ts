import { useCompanyList } from "@/hooks/use-company-list";
import { getPerusahaanProperList } from "@/lib/services/perusahaan.service";
import type { PeringkatProper } from "@/lib/types/perusahaan-proper";

export function usePerusahaanProper(
  page: number,
  search: string,
  sort: "asc" | "desc",
  peringkat: PeringkatProper | "",
  liniBisnisId: number | "", limit: number, milikSaya = false) {
  return useCompanyList(getPerusahaanProperList, { page, limit, search, sort, peringkat, liniBisnisId, milikSaya: milikSaya ? ("1" as const) : ("" as const) });
}

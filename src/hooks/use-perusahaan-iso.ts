import { useCompanyList } from "@/hooks/use-company-list";
import { getPerusahaanIsoList } from "@/lib/services/perusahaan.service";

export function usePerusahaanIso(
  page: number,
  search: string,
  sort: "asc" | "desc",
  liniBisnisId: number | "", limit: number, milikSaya = false) {
  return useCompanyList(getPerusahaanIsoList, { page, limit, search, sort, liniBisnisId, milikSaya: milikSaya ? ("1" as const) : ("" as const) });
}

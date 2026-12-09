import { useCompanyList } from "@/hooks/use-company-list";
import { getPerusahaanTbkList } from "@/lib/services/perusahaan.service";

export function usePerusahaanTbk(
  page: number,
  search: string,
  sort: "asc" | "desc", limit: number) {
  return useCompanyList(getPerusahaanTbkList, { page, limit, search, sort });
}

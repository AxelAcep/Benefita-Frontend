import { useCompanyList } from "@/hooks/use-company-list";
import { getAkunPerusahaan, getPengirimanBrosur, getRekapHarian, getRekapBulanan } from "@/lib/services/bdo-laporan.service";

export const useAkunPerusahaan = (page: number, limit: number, search: string, kategori: string, akun: string, jenisInstansi: string) =>
  useCompanyList(getAkunPerusahaan, { page, limit, search, kategori, akun, jenisInstansi });
export const usePengirimanBrosur = (page: number, limit: number, search: string) =>
  useCompanyList(getPengirimanBrosur, { page, limit, search });
export const useRekapHarian = (page: number, limit: number, search: string, tanggal: string) =>
  useCompanyList(getRekapHarian, { page, limit, search, tanggal });
export const useRekapBulanan = (page: number, limit: number, search: string, bulan: string) =>
  useCompanyList(getRekapBulanan, { page, limit, search, bulan });

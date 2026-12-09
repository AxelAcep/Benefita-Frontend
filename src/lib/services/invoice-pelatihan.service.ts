import { apiList, apiPut, type ListParams } from "@/lib/api/client";
import type {
  InvoicePelatihanItem,
  PengirimanPayload,
  RekapPengirimanItem,
} from "@/lib/types/invoice-pelatihan";

export const invoicePelatihanService = {
  list: (params: ListParams) =>
    apiList<InvoicePelatihanItem>("/api/accounting/invoice-pelatihan", params, "Gagal mengambil daftar invoice."),
};

export const rekapPengirimanService = {
  list: (params: ListParams) =>
    apiList<RekapPengirimanItem>("/api/accounting/rekap-pengiriman", params, "Gagal mengambil rekap pengiriman."),
};

export const simpanPengiriman = (pesertaId: number, payload: PengirimanPayload) =>
  apiPut<unknown>(`/api/accounting/rekap-pengiriman/${pesertaId}`, payload, "Gagal menyimpan data pengiriman.");

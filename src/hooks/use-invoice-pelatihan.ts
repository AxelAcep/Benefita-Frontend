"use client";

import { useResource } from "@/hooks/use-resource";
import { invoicePelatihanService, rekapPengirimanService } from "@/lib/services/invoice-pelatihan.service";
import type { InvoicePelatihanItem, RekapPengirimanItem } from "@/lib/types/invoice-pelatihan";

export function useInvoicePelatihan() {
  return useResource<InvoicePelatihanItem>(invoicePelatihanService, {
    filter: { bulan: "", statusBayar: "" },
    pesanGagal: "Gagal mengambil daftar invoice.",
  });
}

export function useRekapPengiriman() {
  return useResource<RekapPengirimanItem>(rekapPengirimanService, {
    filter: { bulan: "" },
    pesanGagal: "Gagal mengambil rekap pengiriman.",
  });
}

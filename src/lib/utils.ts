import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Hanya digit dari ketikan user ("1.500.000" -> "1500000"). */
export const hanyaDigit = (v: string) => v.replace(/\D/g, "");

/** Tampilan angka dengan titik ribuan ("1500000" -> "1.500.000"). Kosong tetap kosong. */
export const angkaRibuan = (v: string | number | null | undefined) => {
  const s = String(v ?? "").trim();
  // Nilai dari API bisa desimal ("1500000.00"); jangan dibaca sebagai digit.
  if (/^\d+\.\d+$/.test(s)) return Math.round(Number(s)).toLocaleString("id-ID");
  const d = hanyaDigit(s);
  return d ? Number(d).toLocaleString("id-ID") : "";
};

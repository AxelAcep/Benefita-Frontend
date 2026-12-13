// components/base/PerusahaanSelect.tsx

"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Pencil, Search, X } from "lucide-react";
import {
  getListPerusahaan,
  PerusahaanOption,
} from "@/lib/services/dropdown.service";

interface PerusahaanSelectProps {
  value?: string; // noInduk ATAU teks manual
  initialOption?: PerusahaanOption | null;
  /** `opsi` hanya terisi saat memilih dari daftar, bukan saat ketik manual. */
  onChange: (noInduk: string, company: string, opsi?: PerusahaanOption) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  // Default: getListPerusahaan (protected, endpoint admin). Override dengan
  // getListPerusahaanPublic untuk halaman public (mis. /biodata/[id]) yang
  // tidak punya session.
  fetchFn?: (search: string) => Promise<PerusahaanOption[]>;
  /**
   * Izinkan "Lainnya (ketik manual)", yang mengirim teks ketikan sebagai
   * `value`. Hanya boleh untuk kolom teks bebas seperti tujuan surat.
   * Kolom yang isinya kunci asing ke TabPerusahaan (mis. noIndukPerusahaan
   * pada peserta dan biodata) wajib `manual={false}`: backend menolak teks
   * manual dengan "Perusahaan tidak ditemukan".
   */
  manual?: boolean;
}

export function PerusahaanSelect({
  value,
  initialOption,
  onChange,
  placeholder = "Pilih perusahaan...",
  disabled = false,
  error,
  fetchFn = getListPerusahaan,
  manual = true,
}: PerusahaanSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState<PerusahaanOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<PerusahaanOption | null>(
    initialOption && initialOption.noInduk === value ? initialOption : null,
  );
  const [manualMode, setManualMode] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch options saat open atau search berubah
  useEffect(() => {
    if (!open || manualMode) return;
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchFn(search);
        setOptions(data);
      } catch {
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 300); // debounce 300ms

    return () => clearTimeout(timeout);
  }, [open, search, manualMode, fetchFn]);

  // Sync selected label dari value (misal pas edit)
  useEffect(() => {
    let cancelled = false;
    if (!value) {
      setSelected(null);
      return;
    }
    const found = initialOption?.noInduk === value
      ? initialOption
      : options.find((o) => o.noInduk === value);
    if (found) {
      setSelected(found);
      setManualMode(false);
      return;
    }
    // Belum ketemu di options yang lagi ke-load → cek ke seluruh list
    fetchFn("").then((data) => {
      if (cancelled) return;
      const match = data.find((o) => o.noInduk === value);
      if (match) {
        setSelected(match);
        setManualMode(false);
      } else if (manual) {
        // Beneran gak ketemu → berarti value ini teks manual
        setManualMode(true);
      } else {
        setSelected(null);
      }
    }).catch(() => {
      if (!cancelled) setSelected(null);
    });
    return () => { cancelled = true; };
  }, [value, fetchFn, initialOption, manual]);

  const handleSelect = (option: PerusahaanOption) => {
    setSelected(option);
    setManualMode(false);
    onChange(option.noInduk, option.company ?? "", option);
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected(null);
    setManualMode(false);
    onChange("", "");
  };

  const switchToManual = () => {
    setManualMode(true);
    setOpen(false);
    setSelected(null);
  };

  const switchToSearch = () => {
    setManualMode(false);
    onChange("", "");
  };

  const handleManualChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value, e.target.value);
  };

  const inputCls =
    "w-full px-3 py-2 border rounded-xl text-xs text-zinc-700 outline-none transition-all placeholder:text-zinc-300";
  const borderCls = error
    ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100"
    : "border-zinc-200 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100";

  // ─────────────────────────────────────────────
  // MODE MANUAL
  // ─────────────────────────────────────────────
  if (manualMode) {
    return (
      <div className="relative">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={value ?? ""}
            onChange={handleManualChange}
            disabled={disabled}
            placeholder="Ketik nama perusahaan..."
            className={`${inputCls} ${borderCls} ${
              disabled ? "opacity-50 cursor-not-allowed bg-zinc-50" : "bg-white"
            }`}
          />
          {!disabled && (
            <button
              type="button"
              onClick={switchToSearch}
              title="Cari dari daftar perusahaan"
              className="shrink-0 p-2 border border-zinc-200 rounded-xl text-zinc-400 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-[10px] text-red-500">{error}</p>}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // MODE SELECT
  // ─────────────────────────────────────────────
  return (
    <div ref={wrapperRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((p) => !p)}
        className={`${inputCls} ${borderCls} flex items-center justify-between gap-2 text-left ${
          disabled
            ? "opacity-50 cursor-not-allowed bg-zinc-50"
            : "bg-white cursor-pointer"
        }`}
      >
        <span className={selected ? "text-zinc-700" : "text-zinc-300"}>
          {selected
            ? `${selected.company ?? "-"} (${selected.noInduk})`
            : placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {selected && !disabled && (
            <span
              onClick={handleClear}
              className="text-zinc-300 hover:text-zinc-500 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden">
          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-100">
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari perusahaan..."
              className="flex-1 text-xs text-zinc-700 outline-none placeholder:text-zinc-300"
            />
          </div>

          {/* Pinned option: Lainnya / manual */}
          {manual && (
            <button
              type="button"
              onClick={switchToManual}
              className="w-full flex items-center gap-2 text-left px-3 py-2.5 text-xs text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 border-b border-zinc-100 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium">Lainnya (ketik manual)</span>
            </button>
          )}

          {/* Options */}
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
              </div>
            ) : options.length === 0 ? (
              <p className="text-center text-xs text-zinc-400 py-6">
                Tidak ada hasil
              </p>
            ) : (
              options.map((opt) => (
                <button
                  key={opt.noInduk}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left px-3 py-2.5 text-xs hover:bg-emerald-50 transition-colors ${
                    selected?.noInduk === opt.noInduk
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-zinc-700"
                  }`}
                >
                  <p className="font-medium">{opt.company ?? "-"}</p>
                  <p className="text-[10px] text-zinc-400">{opt.noInduk}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-1 text-[10px] text-red-500">{error}</p>}
    </div>
  );
}

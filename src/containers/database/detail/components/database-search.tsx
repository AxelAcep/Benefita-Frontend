"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  searchDatabaseSuggestions,
  type DatabaseSuggestion,
  type JenisInstansi,
} from "@/lib/services/database-search.service";

const jenisLabel: Record<JenisInstansi, { nama: string; slug: string }> = {
  PERUSAHAAN: { nama: "Perusahaan", slug: "perusahaan" },
  RUMAH_SAKIT: { nama: "Rumah Sakit", slug: "rumah-sakit" },
  PEMDA: { nama: "Pemda", slug: "pemda" },
  INSTANSI_DAERAH: { nama: "Instansi Daerah", slug: "instansi-daerah" },
  SEKOLAH: { nama: "Sekolah", slug: "sekolah" },
};

export default function DatabaseSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DatabaseSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const term = query.trim();

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const items = await searchDatabaseSuggestions(term, controller.signal);
        if (!controller.signal.aborted) setResults(items);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Gagal mencari database.");
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [term]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  const goTo = (item: DatabaseSuggestion) => {
    setOpen(false);
    router.push(`/database/${jenisLabel[item.jenisInstansi].slug}/${encodeURIComponent(item.id)}`);
  };

  return (
    <div ref={containerRef} className="relative w-1/2 max-w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          role="combobox"
          aria-label="Cari semua database"
          aria-expanded={open && Boolean(term)}
          aria-controls="database-search-results"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 && results[activeIndex] ? `database-suggestion-${activeIndex}` : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setResults([]);
            setError("");
            setLoading(Boolean(event.target.value.trim()));
            setActiveIndex(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key === "ArrowDown" && results.length) {
              event.preventDefault();
              setActiveIndex((index) => (index + 1) % results.length);
            }
            if (event.key === "ArrowUp" && results.length) {
              event.preventDefault();
              setActiveIndex((index) => (index <= 0 ? results.length - 1 : index - 1));
            }
            if (event.key === "Enter" && results.length) {
              event.preventDefault();
              goTo(results[activeIndex >= 0 ? activeIndex : 0]);
            }
          }}
          placeholder="Cari semua database..."
          className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {open && term && (
        <div id="database-search-results" role="listbox" aria-label="Saran database" className="absolute right-0 z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg">
          {loading ? (
            <p role="status" className="px-3 py-2 text-sm text-zinc-500">Mencari...</p>
          ) : error ? (
            <p role="alert" className="px-3 py-2 text-sm text-red-600">{error}</p>
          ) : results.length ? results.map((item, index) => (
            <button
              key={`${item.jenisInstansi}-${item.id}`}
              id={`database-suggestion-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => goTo(item)}
              className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-emerald-50 ${index === activeIndex ? "bg-emerald-50" : ""}`}
            >
              <span className="min-w-0 truncate text-zinc-800">{item.nama}</span>
              <span className="shrink-0 text-xs text-zinc-500">{jenisLabel[item.jenisInstansi].nama}</span>
            </button>
          )) : (
            <p role="status" className="px-3 py-2 text-sm text-zinc-500">Tidak ada hasil.</p>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

// Tema disimpan di localStorage dan dipasang sebagai data-theme di <html>;
// warnanya diatur di globals.css (blok html[data-theme=...]).
const TEMA = [
  { key: "default", label: "Default" },
  { key: "warna", label: "Alternatif" },
  { key: "gelap", label: "Gelap" },
] as const;
type Tema = (typeof TEMA)[number]["key"];

export function ThemeSwitcher() {
  const [tema, setTema] = useState<Tema>("default");

  useEffect(() => {
    setTema((document.documentElement.dataset.theme as Tema) || "default");
  }, []);

  const pilih = (t: Tema) => {
    setTema(t);
    document.documentElement.dataset.theme = t;
    localStorage.setItem("tema", t);
  };

  return (
    <div role="group" aria-label="Tema tampilan" className="flex rounded-lg border border-zinc-200 p-0.5">
      {TEMA.map((t) => (
        <button
          key={t.key}
          type="button"
          aria-pressed={tema === t.key}
          onClick={() => pilih(t.key)}
          className="rounded-md px-2.5 py-1 text-[11px] font-semibold text-zinc-500 transition-colors hover:text-zinc-800 aria-pressed:bg-emerald-500 aria-pressed:text-white"
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

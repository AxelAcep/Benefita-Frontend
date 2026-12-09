import { ChevronDown } from "lucide-react";

export const PAGE_SIZE_OPTIONS = [100, 200, 500, 1000];

export function PageSizeSelect({ value, onChange, disabled }: { value: number; onChange: (size: number) => void; disabled?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-[11px] text-zinc-400 whitespace-nowrap">
      Baris per halaman
      <span className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="h-7 appearance-none rounded-lg border border-zinc-200 bg-white pl-2.5 pr-7 text-[11px] font-semibold text-zinc-600 outline-none transition-colors hover:bg-zinc-50 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {PAGE_SIZE_OPTIONS.map(size => <option key={size} value={size}>{size}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-400" />
      </span>
    </label>
  );
}

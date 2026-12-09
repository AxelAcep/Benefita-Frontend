/** Badge singkatan pemegang akses ENV/CSR/TSM/EPM (mis. "SL, EE"). */
export const AKSES_COLOR = {
  env: { bg: "bg-blue-100", text: "text-blue-700" },
  csr: { bg: "bg-emerald-100", text: "text-emerald-800" },
  tsm: { bg: "bg-purple-100", text: "text-purple-800" },
  epm: { bg: "bg-yellow-100", text: "text-yellow-800" },
};

export function AksesBadge({ val, color }: { val: string | null; color: { bg: string; text: string } }) {
  if (!val) return <span className="text-zinc-300 select-none">–</span>;
  return (
    <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[11px] font-bold tracking-wide ${color.bg} ${color.text}`}>
      {val}
    </span>
  );
}

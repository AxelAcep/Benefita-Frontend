import { UserCheck } from "lucide-react";

/** Tombol filter "Punya Saya": hanya perusahaan yang salah satu aksesnya dipegang akun yang login. */
export function MilikSayaToggle({ aktif, onChange }: { aktif: boolean; onChange: (aktif: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={() => onChange(!aktif)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold whitespace-nowrap transition-colors ${
        aktif ? "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
      }`}
    >
      <UserCheck className="w-3.5 h-3.5" />
      Punya Saya
    </button>
  );
}

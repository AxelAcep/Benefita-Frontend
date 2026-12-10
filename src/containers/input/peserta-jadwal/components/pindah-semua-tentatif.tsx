"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePindahPeserta } from "@/hooks/use-pindah-peserta";
import { PindahPesertaDialog } from "@/components/base/pindah-peserta-dialog";

function DialogSemua({ noJadwal, onClose, onSuccess }: { noJadwal: string; onClose: () => void; onSuccess: () => void }) {
  const m = usePindahPeserta(noJadwal);
  const ids = m.data?.peserta.map((p) => p.id) ?? [];
  return <PindahPesertaDialog open rencana={m.data} pesertaIds={ids} semua loading={m.loading} saving={m.saving}
    error={m.error || m.saveError} perluMuatUlang={m.perluMuatUlang} onClose={onClose} onReload={m.muatUlang}
    onConfirm={async () => {
      const hasil = await m.simpan(ids, true);
      if (!hasil) return;
      toast.success(`${hasil.jumlah} peserta tentatif berhasil dipindahkan ke jadwal ${hasil.tujuan.noJadwal}.`);
      onSuccess();
      onClose();
    }} />;
}

export function PindahSemuaTentatif({ noJadwal, onSuccess }: { noJadwal: string; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
      Pindah Semua Tentatif
    </button>
    {open && <DialogSemua noJadwal={noJadwal} onClose={() => setOpen(false)} onSuccess={onSuccess} />}
  </>;
}

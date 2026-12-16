"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getMateri,
  hapusMateri,
  uploadMateri,
  type MateriItem,
} from "@/lib/services/materi.service";

const tahunIni = new Date().getFullYear();

export function useMateriManage() {
  const [data, setData] = useState<MateriItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [mengunggah, setMengunggah] = useState(false);

  const [jenis, setJenis] = useState<"jadwal-tahunan" | "flyer">("jadwal-tahunan");
  // Jadwal tahunan biasanya disiapkan untuk tahun depan; flyer untuk bulan ini.
  const [tahun, setTahun] = useState(tahunIni + 1);
  const [bulan, setBulan] = useState(new Date().getMonth() + 1);
  const [file, setFile] = useState<File | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getMateri());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memuat daftar materi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  function pilihJenis(nilai: "jadwal-tahunan" | "flyer") {
    setJenis(nilai);
    setTahun(nilai === "flyer" ? tahunIni : tahunIni + 1);
  }

  async function simpan() {
    if (!file) {
      toast.error("Pilih berkasnya dulu.");
      return;
    }
    setMengunggah(true);
    try {
      await uploadMateri({ file, jenis, tahun, bulan });
      toast.success("Berkas tersimpan.");
      setFile(null);
      await muat();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah berkas.");
    } finally {
      setMengunggah(false);
    }
  }

  async function hapus(nama: string) {
    try {
      await hapusMateri(nama);
      toast.success("Berkas dihapus.");
      await muat();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus berkas.");
    }
  }

  return {
    data, loading, mengunggah,
    jenis, pilihJenis, tahun, setTahun, bulan, setBulan, file, setFile,
    simpan, hapus, muat,
  };
}

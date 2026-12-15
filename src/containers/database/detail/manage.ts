"use client";

import { useEffect, useState } from "react";
import { useHakAksesPerusahaan, usePermohonanHakAkses } from "@/hooks/use-perusahaan";
import { useDropdownSales } from "@/hooks/use-dropdown-sales";
import { useUpdateHakAkses } from "@/hooks/use-update-hak";
import type { AkunStatus } from "./components/card-overview";

export type TabKey = "detail" | "peserta" | "contact-person" | "daily" | "riwayat";

export function useDetailInstansiManage(id: string) {
  const { data, loading, error, refetch } = useHakAksesPerusahaan(id);
  const { data: pegawaiOptions } = useDropdownSales();
  const { update, loading: updating, error: updateError } = useUpdateHakAkses();

  const [activeTab, setActiveTab] = useState<TabKey>("detail");
  const [isPosModalOpen, setPosModalOpen] = useState(false);
  const { create, loading: creatingPermohonan } = usePermohonanHakAkses();
  const [isRequestPosisiOpen, setRequestPosisiOpen] = useState(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    env: { status: "MA" as AkunStatus, pegawaiIds: [] as string[] },
    csr: { status: "MU" as AkunStatus, pegawaiIds: [] as string[] },
    tsm: { status: "AM" as AkunStatus, pegawaiIds: [] as string[] },
    epm: { status: "-" as AkunStatus, pegawaiIds: [] as string[] },
  });

  // Bidang yang tidak dipegang siapa pun ditulis MA, sama seperti kolom acc
  // di CRM lama. Bawaannya MA, bukan "-", supaya status kosong selalu
  // terbaca satu cara saja.
  const mapStatus = (status: string | null | undefined): AkunStatus => {
    const validStatuses: AkunStatus[] = ["MA", "MU", "AM", "-"];
    return status && validStatuses.includes(status as AkunStatus)
      ? (status as AkunStatus)
      : "MA";
  };

  // Bidang yang sudah ada pemegangnya atau sudah diajukan akun ini tidak
  // ditawarkan lagi: backend menolaknya, jadi menampilkannya hanya menipu.
  // Sisanya dibedakan per status: MA boleh diambil langsung, MU dan AM harus
  // menunggu persetujuan admin.
  const permohonanPending = data?.permohonanSaya ?? [];
  const jenisAksesTersedia = (["ENV", "CSR", "TSM", "EPM"] as const)
    .filter(
      (jenis) =>
        !data?.akses?.some(
          (a) => a.jenisAkses === jenis && a.sekarang && a.pegawai,
        ) && !permohonanPending.some((p) => p.jenisAkses === jenis),
    )
    .map((jenis) => {
      const status =
        data?.akses?.find((a) => a.jenisAkses === jenis && a.sekarang)?.status ??
        null;
      return { jenis, status, langsung: status === "MA" };
    });

  const handleRequestPosisiSubmit = async (jenisAkses: string) => {
    try {
      const hasil = await create({ perusahaanId: id, jenisAkses });
      setNotification({
        message: hasil?.langsung
          ? `Hak akses ${jenisAkses} langsung diberikan.`
          : "Permohonan berhasil diajukan, menunggu persetujuan admin.",
        type: "success",
      });
      setRequestPosisiOpen(false);
      refetch();
    } catch (err) {
      setNotification({
        message: err instanceof Error ? err.message : "Gagal mengajukan permohonan.",
        type: "error",
      });
    }
  };

  const handleModalSubmit = async () => {
    const payload = {
      perusahaanId: id!,
      akses: Object.entries(formData).map(([key, val]) => ({
        jenisAkses: key.toUpperCase(),
        pegawaiIds: val.pegawaiIds,
        status: val.status,
      })),
    };

    try {

      await update(payload);

      setNotification({
        message: "Hak akses berhasil diperbarui!",
        type: "success",
      });
      setModalOpen(false);
      refetch();
    } catch (err) {

      setNotification({
        message: err instanceof Error ? err.message : "Gagal memperbarui hak akses.",
        type: "error",
      });

    }
  };

  useEffect(() => {
    if (data && data.akses) {
      // data.akses adalah riwayat; form hanya mengisi pemegang SEKARANG.
      // Satu bidang satu orang, jadi hasilnya paling banyak satu id.
      const getIdsByJenis = (jenis: string) =>
        data.akses
          .filter((a) => a.jenisAkses === jenis && a.sekarang)
          .map((a) => a.pegawai?.id)
          .filter((id): id is string => Boolean(id));

      setFormData({
        env: {
          status: mapStatus(
            data.akses.find((a) => a.jenisAkses === "ENV" && a.sekarang)?.status,
          ),
          pegawaiIds: getIdsByJenis("ENV"),
        },
        csr: {
          status: mapStatus(
            data.akses.find((a) => a.jenisAkses === "CSR" && a.sekarang)?.status,
          ),
          pegawaiIds: getIdsByJenis("CSR"),
        },
        tsm: {
          status: mapStatus(
            data.akses.find((a) => a.jenisAkses === "TSM" && a.sekarang)?.status,
          ),
          pegawaiIds: getIdsByJenis("TSM"),
        },
        epm: {
          status: mapStatus(
            data.akses.find((a) => a.jenisAkses === "EPM" && a.sekarang)?.status,
          ),
          pegawaiIds: getIdsByJenis("EPM"),
        },
      });
    }
  }, [data]);

  return {
    data, loading, error, refetch, pegawaiOptions, updating, updateError,
    activeTab, setActiveTab, isPosModalOpen, setPosModalOpen, creatingPermohonan,
    isRequestPosisiOpen, setRequestPosisiOpen, notification, setNotification,
    isModalOpen, setModalOpen, formData, setFormData, mapStatus,
    jenisAksesTersedia, permohonanPending,
    handleRequestPosisiSubmit, handleModalSubmit,
  };
}

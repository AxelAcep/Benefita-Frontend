"use client";

import React, { useEffect, useState } from "react";
import { X, Save } from "lucide-react";
import type { DailyActivityItem } from "@/lib/services/perusahaan.service";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type DailyActivityFormData = {
  nama: string;
  kontak: string;
  jenisTraining: string;
  keterangan: string;
  kategori: string;
  inout: string;
  tanggal: string;
  dateTarget: string;
};

interface ModalDailyActivityProps {
  data: DailyActivityItem | null;
  isLoading?: boolean;
  isSaving?: boolean;
  /**
   * Jenis akses yang dipegang user yang login DI perusahaan ini (aksesSaya).
   * Kategori dibatasi ke itu saja. Tidak diisi berarti tidak dibatasi.
   */
  aksesSaya?: string[];
  onClose: () => void;
  onSubmit: (form: DailyActivityFormData) => void;
}

/** KEU bukan jenis hak akses, jadi selalu tersedia. */
const KATEGORI_AKSES = ["ENV", "CSR", "TSM", "EPM"];
const KATEGORI_SELALU = ["KEU"];

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

const EMPTY_FORM: DailyActivityFormData = {
  nama: "",
  kontak: "",
  jenisTraining: "",
  keterangan: "",
  kategori: "",
  inout: "",
  tanggal: "",
  dateTarget: "",
};

function toForm(item: DailyActivityItem): DailyActivityFormData {
  return {
    nama: item.nama ?? "",
    kontak: item.kontak ?? "",
    jenisTraining: item.jenisTraining ?? "",
    keterangan: item.keterangan ?? "",
    kategori: item.kategori ?? "",
    inout: item.inout === "IN" ? "I" : item.inout === "OUT" ? "O" : item.inout ?? "",
    tanggal: item.tanggal ?? "",
    dateTarget: item.dateTarget
      ? new Date(item.dateTarget).toISOString().split("T")[0]
      : "",
  };
}

// ─────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────

export default function ModalDailyActivity({
  data,
  isLoading = false,
  isSaving = false,
  aksesSaya,
  onClose,
  onSubmit,
}: ModalDailyActivityProps) {
  const tampil = usePrefixPegawai();
  const isEdit = data !== null;

  // Tanpa akses sama sekali, semua kategori tetap ditampilkan supaya input
  // tidak terkunci; catatan di bawah select menjelaskan sebabnya.
  const dipegang = (aksesSaya ?? []).map((a) => a.toUpperCase());
  const pilihanKategori = [
    ...(dipegang.length ? KATEGORI_AKSES.filter((k) => dipegang.includes(k)) : KATEGORI_AKSES),
    ...KATEGORI_SELALU,
  ];

  const [form, setForm] = useState<DailyActivityFormData>(
    isEdit ? toForm(data) : EMPTY_FORM,
  );

  useEffect(() => {
    setForm(isEdit ? toForm(data) : EMPTY_FORM);
  }, [data]);

  const set = <K extends keyof DailyActivityFormData>(
    key: K,
    value: DailyActivityFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    if (!form.nama.trim() || !form.kontak.trim()) return;
    onSubmit(form);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !isSaving) onClose();
  };

  // ── Loading state ──
  if (isLoading) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 [&>*]:my-auto bg-black/40 backdrop-blur-sm px-4"
        onClick={handleBackdropClick}
      >
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6">
          <div className="flex items-center justify-center py-10 text-sm text-zinc-400">
            Memuat data...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 [&>*]:my-auto bg-black/40 backdrop-blur-sm px-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* ── Header ── */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-800">
              {isEdit ? "Edit Daily Activity" : "Tambah Daily Activity"}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isEdit
                ? "Perbarui informasi daily activity."
                : "Isi informasi daily activity baru."}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="text-zinc-400 hover:text-zinc-600 transition-colors mt-0.5 disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border-t border-zinc-100 mx-6" />

        {/* ── Body ── */}
        <div className="px-6 py-5 space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-600">Nama kontak</label>
            <input value={form.nama} onChange={(e) => set("nama", e.target.value)} disabled={isSaving} maxLength={255} required className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800" />
          </div>
          {data && <p className="text-xs text-zinc-600">F-UP: {data.followUp || tampil(data.pegawai) || "-"}</p>}
          {/* Row 1: Kontak + Jenis Training */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                Kontak
              </label>
              <input
                type="text"
                value={form.kontak}
                onChange={(e) => set("kontak", e.target.value)}
                disabled={isSaving}
                placeholder="WhatsApp, WA, telepon, atau email"
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition disabled:opacity-50 disabled:bg-zinc-50"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                Jenis Training
              </label>
              <select
                value={form.jenisTraining}
                onChange={(e) => set("jenisTraining", e.target.value)}
                disabled={isSaving}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition bg-white appearance-none disabled:opacity-50 disabled:bg-zinc-50"
              >
                <option value="">Pilih Jenis Training</option>
                {form.jenisTraining && !["REG", "INH_1", "INH_2", "INH_3", "INH_4", "INH_5", "KONS"].includes(form.jenisTraining) && <option value={form.jenisTraining}>{form.jenisTraining}</option>}
                <option value="REG">REG</option>
                <option value="INH_1">INH_1</option>
                <option value="INH_2">INH_2</option>
                <option value="INH_3">INH_3</option>
                <option value="INH_4">INH_4</option>
                <option value="INH_5">INH_5</option>
                <option value="KONS">KONS</option>
              </select>
            </div>
          </div>

          {/* Row 2: Kategori + In/Out */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                Kategori
              </label>
              <select
                value={form.kategori}
                onChange={(e) => set("kategori", e.target.value)}
                disabled={isSaving}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition bg-white appearance-none disabled:opacity-50 disabled:bg-zinc-50"
              >
                <option value="">Pilih Kategori</option>
                {form.kategori && !pilihanKategori.includes(form.kategori) && (
                  <option value={form.kategori}>{form.kategori}</option>
                )}
                {pilihanKategori.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
              {aksesSaya && aksesSaya.length === 0 && (
                <p className="text-[11px] text-amber-700">
                  Anda tidak memegang akun di perusahaan ini, jadi semua kategori ditampilkan.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                In/Out
              </label>
              <select
                value={form.inout}
                onChange={(e) => set("inout", e.target.value)}
                disabled={isSaving}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition bg-white appearance-none disabled:opacity-50 disabled:bg-zinc-50"
              >
                <option value="">Pilih</option>
                <option value="I">I — Masuk</option>
                <option value="O">O — Keluar</option>
              </select>
            </div>
          </div>

          {/* Row 3: Tanggal + Date Target */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                Tanggal{" "}
                {!isEdit && (
                  <span className="text-zinc-400 font-normal">
                    (otomatis hari ini)
                  </span>
                )}
              </label>
              <input
                type="date"
                value={
                  isEdit ? form.tanggal : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
                }
                onChange={(e) => set("tanggal", e.target.value)}
                disabled={true}
                className={`w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition ${
                  !isEdit
                    ? "bg-zinc-50 text-zinc-500 cursor-not-allowed"
                    : "disabled:opacity-50 disabled:bg-zinc-50"
                }`}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-600">
                Date Target{" "}
                <span className="text-zinc-400 font-normal">(opsional)</span>
              </label>
              <input
                type="date"
                value={form.dateTarget}
                onChange={(e) => set("dateTarget", e.target.value)}
                disabled={isSaving}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition disabled:opacity-50 disabled:bg-zinc-50"
              />
            </div>
          </div>

          {/* Row 4: Keterangan */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-600">
              Keterangan
            </label>
            <textarea
              value={form.keterangan}
              onChange={(e) => set("keterangan", e.target.value)}
              disabled={isSaving}
              placeholder="Keterangan aktivitas"
              rows={4}
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition resize-none disabled:opacity-50 disabled:bg-zinc-50"
            />
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-zinc-100">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-xs border border-zinc-200 rounded-lg text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !form.nama.trim() || !form.kontak.trim()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg disabled:opacity-40 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

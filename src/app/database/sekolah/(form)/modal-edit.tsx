"use client";

import React, { useEffect, useState } from "react";
import { X, Save } from "lucide-react";
import FormInput from "@/components/base/form-input";
import type { PerusahaanFormData } from "./card-perusahaan";
import type { LokasiFormData, ZonaWaktu } from "./card-lokasi";
import type { SertifikasiFormData } from "./card-sertifikasi";
import type { KlasifikasiFormData } from "./card-klasifikasi";
import type { PropertiFinansialFormData } from "./card-properti";
import type { InformasiLainnyaFormData } from "./card-lainya";
import type { KontakFormData } from "./card-kontak";
import type { InformasiDaerahFormData } from "./card-informasi-daerah";
import type { BidangKedinasanFormData } from "./card-bidang-kedinasan";
import type {
  StatistikProperFormData,
  StatistikProperRow,
} from "./card-proper";
import type { LokasiPemdaFormData } from "./card-lokasi-pemda";
import type { InstansiDaerahFormData } from "./card-instansi-daerah";
import type { InformasiInstansiFormData } from "./card-informasi-instansi";
import type { TrainingFormData } from "./card-training";
import type { PrioritasFormData } from "./card-prioritas";
import type { InstansiSekolahFormData } from "./card-instansi-sekolah";
import type { LokasiSekolahFormData } from "./card-lokasi-sekolah";
import type { InformasiSekolahDetailFormData } from "./card-infromasi-sekolah-detail";

import type FormState from "../[id]/page";
import { useRole } from "@/hooks/use-role";

// ─────────────────────────────────────────────
// SHARED UI PRIMITIVES
// ─────────────────────────────────────────────

function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 2,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "-"}
        rows={rows}
        className="w-full px-3 py-2 text-xs text-zinc-700 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all resize-none placeholder:text-zinc-300"
      />
    </div>
  );
}

function FormSelect({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 text-xs text-zinc-700 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all disabled:bg-white disabled:cursor-not-allowed appearance-none"
      >
        <option value="">Belum ada data</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const ZONA_OPTIONS: ZonaWaktu[] = ["WIB", "WITA", "WIT", "-"];

function ZonaWaktuSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ZonaWaktu;
  onChange: (v: ZonaWaktu) => void;
}) {
  return (
    <div className="flex flex-col gap-1 min-w-[90px]">
      <label className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ZonaWaktu)}
        className="w-full px-3 py-2 text-xs text-zinc-700 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all"
      >
        {ZONA_OPTIONS.map((z) => (
          <option key={z} value={z}>
            {z}
          </option>
        ))}
      </select>
    </div>
  );
}

const numberInputClass =
  "w-full px-3 py-2 text-xs text-zinc-700 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all placeholder:text-zinc-300";

// ─────────────────────────────────────────────
// MODAL WRAPPER
// ─────────────────────────────────────────────

interface ModalWrapperProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
  children: React.ReactNode;
}

function ModalWrapper({
  title,
  subtitle,
  onClose,
  onSave,
  isSaving,
  children,
}: ModalWrapperProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 [&>*]:my-auto">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-zinc-100">
          <div>
            <p className="text-sm font-bold text-zinc-800">{title}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-zinc-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 rounded-lg transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MODAL PERUSAHAAN
// ─────────────────────────────────────────────

interface ModalPerusahaanProps {
  initialData: PerusahaanFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: PerusahaanFormData) => void;
}

export function ModalPerusahaan({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalPerusahaanProps) {
  const [form, setForm] = useState<PerusahaanFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof PerusahaanFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Identitas"
      subtitle="Perbarui informasi yang diperlukan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Nama Perusahaan"
        value={form.instansi}
        onChange={(v) => setField("instansi", v)}
        placeholder="Nama instansi atau perusahaan"
      />
      <div className="grid grid-cols-2 gap-3">
        <FormInput
          label="Kode"
          value={form.kode}
          onChange={(v) => setField("kode", v)}
          placeholder="PR00000"
        />
        <FormInput
          label="ID Simpel"
          value={form.idSimpel}
          onChange={(v) => setField("idSimpel", v)}
          placeholder="000"
        />
      </div>
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL LOKASI
// ─────────────────────────────────────────────

interface ModalLokasiProps {
  initialData: LokasiFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: LokasiFormData) => void;
}

export function ModalLokasi({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalLokasiProps) {
  const [form, setForm] = useState<LokasiFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField<K extends keyof LokasiFormData>(
    key: K,
    value: LokasiFormData[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Lokasi"
      subtitle="Perbarui alamat pusat dan factory."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <div className="flex flex-col gap-8 px-6 py-4">
        {/* Alamat Pusat */}
        <div className="flex flex-col md:flex-row md:items-center md:gap-6">
          <div className="flex-1">
            <FormTextarea
              label="Alamat Pusat"
              value={form.alamatPusat}
              onChange={(v) => setField("alamatPusat", v)}
              placeholder="Jl. Contoh Alamat No.123, Jakarta"
              rows={6} // memperbesar textarea
            />
          </div>
          <div className="mt-3 md:mt-0 md:w-48">
            <ZonaWaktuSelect
              label="Zona Waktu"
              value={form.zonaWaktuPusat}
              onChange={(v) => setField("zonaWaktuPusat", v)}
            />
          </div>
        </div>

        {/* Alamat Factory */}
        <div className="flex flex-col md:flex-row md:items-center md:gap-6">
          <div className="flex-1">
            <FormTextarea
              label="Alamat Factory"
              value={form.alamatFactory}
              onChange={(v) => setField("alamatFactory", v)}
              placeholder="Jl. Contoh Factory No.456, Bandung"
              rows={6} // memperbesar textarea
            />
          </div>
          <div className="mt-3 md:mt-0 md:w-48">
            <ZonaWaktuSelect
              label="Zona Waktu"
              value={form.zonaWaktuFactory}
              onChange={(v) => setField("zonaWaktuFactory", v)}
            />
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}
// ─────────────────────────────────────────────
// MODAL KONTAK
// ─────────────────────────────────────────────

interface ModalKontakProps {
  initialData: KontakFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: KontakFormData) => void;
}

export function ModalKontak({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalKontakProps) {
  const [form, setForm] = useState<KontakFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof KontakFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6 [&>*]:my-auto">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-zinc-100">
          <div>
            <p className="text-sm font-bold text-zinc-800">Edit Kontak</p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Perbarui informasi kontak perusahaan.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <FormInput
            label="Telepon"
            value={form.telpon}
            onChange={(v) => setField("telpon", v)}
            placeholder="+62..."
          />
          <FormInput
            label="Fax"
            value={form.fax}
            onChange={(v) => setField("fax", v)}
            placeholder="+62..."
          />
          <FormInput
            label="Email"
            value={form.email}
            onChange={(v) => setField("email", v)}
            placeholder="email@perusahaan.com"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-zinc-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            onClick={() => onSave(form)}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 rounded-lg transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MODAL SERTIFIKASI
// ─────────────────────────────────────────────

interface ModalSertifikasiProps {
  initialData: SertifikasiFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: SertifikasiFormData) => void;
}

export function ModalSertifikasi({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalSertifikasiProps) {
  const [form, setForm] = useState<SertifikasiFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof SertifikasiFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Sertifikasi"
      subtitle="Perbarui data sertifikasi perusahaan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="ISO 9001"
        value={form.iso9001}
        onChange={(v) => setField("iso9001", v)}
        placeholder="-"
      />
      <FormInput
        label="ISO 14001"
        value={form.iso14001}
        onChange={(v) => setField("iso14001", v)}
        placeholder="-"
      />
      <FormInput
        label="OHSAS 18001"
        value={form.ohsas18001}
        onChange={(v) => setField("ohsas18001", v)}
        placeholder="-"
      />
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL KLASIFIKASI
// ─────────────────────────────────────────────

interface ModalKlasifikasiProps {
  initialData: KlasifikasiFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: KlasifikasiFormData) => void;
}

export function ModalKlasifikasi({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalKlasifikasiProps) {
  const [form, setForm] = useState<KlasifikasiFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof KlasifikasiFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Klasifikasi & Kepemilikan"
      subtitle="Perbarui data klasifikasi perusahaan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Kategori CPN"
        value={form.kategoriCpn}
        onChange={(v) => setField("kategoriCpn", v)}
        placeholder="-"
      />
      <div className="grid grid-cols-2 gap-3">
        <FormInput
          label="Line Bisnis"
          value={form.lineBisnis}
          onChange={(v) => setField("lineBisnis", v)}
          placeholder="-"
        />
        <FormInput
          label="Sub Kategori"
          value={form.lineBisnisSub}
          onChange={(v) => setField("lineBisnisSub", v)}
          placeholder="Sub kategori"
        />
      </div>
      <FormInput
        label="Permodalan"
        value={form.permodalan}
        onChange={(v) => setField("permodalan", v)}
        placeholder="-"
      />
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL PROPERTI FINANSIAL
// ─────────────────────────────────────────────

interface ModalPropertiFinansialProps {
  initialData: PropertiFinansialFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: PropertiFinansialFormData) => void;
}

export function ModalPropertiFinansial({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalPropertiFinansialProps) {
  // Prioritas MA/NN hanya boleh diubah Super Admin/Admin (dijaga juga di backend).
  const { isAdmin } = useRole();
  const [form, setForm] = useState<PropertiFinansialFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof PropertiFinansialFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Properti & Finansial"
      subtitle="Perbarui data properti dan finansial perusahaan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      {/* Sub Bidang PROPER */}
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
          Sub Bidang PROPER
        </label>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-1">
            <input
              type="number"
              value={form.subBidangNilai}
              onChange={(e) => setField("subBidangNilai", e.target.value)}
              placeholder="0"
              className={numberInputClass}
            />
            <span className="text-[10px] text-zinc-400">Nilai</span>
          </div>
          <div className="flex flex-col gap-1">
            <input
              type="number"
              value={form.subBidangBatasEmas}
              onChange={(e) => setField("subBidangBatasEmas", e.target.value)}
              placeholder="0"
              className={numberInputClass}
            />
            <span className="text-[10px] text-zinc-400 leading-tight">
              Nilai batas
              <br />
              bawah Emas
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <input
              type="number"
              value={form.subBidangBatasHijau}
              onChange={(e) => setField("subBidangBatasHijau", e.target.value)}
              placeholder="0"
              className={numberInputClass}
            />
            <span className="text-[10px] text-zinc-400 leading-tight">
              Nilai batas
              <br />
              bawah Hijau
            </span>
          </div>
        </div>
      </div>

      <FormTextarea
        label="Fasilitas"
        value={form.fasilitas}
        onChange={(v) => setField("fasilitas", v)}
        rows={3}
      />
      <FormTextarea
        label="Info Keuangan"
        value={form.infoKeuangan}
        onChange={(v) => setField("infoKeuangan", v)}
      />
      <FormTextarea
        label="Keterangan"
        value={form.keterangan}
        onChange={(v) => setField("keterangan", v)}
      />
      <FormInput
        label="Group"
        value={form.group}
        onChange={(v) => setField("group", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="BDO Action"
        value={form.bdoAction}
        onChange={(v) => setField("bdoAction", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Prioritas (MA/NN)"
        value={form.prioritasMANN}
        onChange={(v) => setField("prioritasMANN", v)}
        disabled={!isAdmin}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Prioritas (AE)"
        value={form.prioritasAE}
        onChange={(v) => setField("prioritasAE", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Vendor"
        value={form.vendor}
        onChange={(v) => setField("vendor", v)}
        placeholder="Belum ada data"
      />
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL INFORMASI LAINNYA
// ─────────────────────────────────────────────

interface ModalInformasiLainnyaProps {
  initialData: InformasiLainnyaFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InformasiLainnyaFormData) => void;
}

export function ModalInformasiLainnya({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInformasiLainnyaProps) {
  const [form, setForm] = useState<InformasiLainnyaFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InformasiLainnyaFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Informasi Lainnya"
      subtitle="Perbarui informasi tambahan perusahaan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Cabang (Site)"
        value={form.cabangSite}
        onChange={(v) => setField("cabangSite", v)}
        placeholder="-"
      />
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
          Pesaing
        </label>
        <input
          type="text"
          value={form.pesaing}
          onChange={(e) => setField("pesaing", e.target.value)}
          placeholder="-"
          className="w-full px-3 py-2 text-xs text-emerald-600 bg-white border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all placeholder:text-zinc-300"
        />
      </div>
      <FormTextarea
        label="Kebutuhan Training"
        value={form.kebutuhanTraining}
        onChange={(v) => setField("kebutuhanTraining", v)}
        placeholder="EM-01|EM-05|..."
        rows={2}
      />
      <FormTextarea
        label="Prosedur Pelatihan"
        value={form.prosedurPelatihan}
        onChange={(v) => setField("prosedurPelatihan", v)}
        rows={3}
      />
    </ModalWrapper>
  );
}

//MODAL INFORMASI DAERAH
interface ModalInformasiDaerahProps {
  initialData: InformasiDaerahFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InformasiDaerahFormData) => void;
}

export function ModalInformasiDaerah({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInformasiDaerahProps) {
  const [form, setForm] = useState<InformasiDaerahFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InformasiDaerahFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Informasi Daerah"
      subtitle="Perbarui informasi instansi dan data daerah."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Instansi"
        value={form.instansi}
        onChange={(v) => setField("instansi", v)}
        placeholder="Nama instansi daerah"
      />
      <FormInput
        label="Keterangan"
        value={form.keterangan}
        onChange={(v) => setField("keterangan", v)}
        placeholder="Contoh: Bup. Periode 2004 - 2009"
      />
      <FormInput
        label="Sekilas LH"
        value={form.sekilasLh}
        onChange={(v) => setField("sekilasLh", v)}
        placeholder="Informasi sekilas lingkungan hidup"
      />
      <FormInput
        label="RSUD"
        value={form.rsud}
        onChange={(v) => setField("rsud", v)}
        placeholder="Contoh: RSU Dr. Slamet Garut"
      />
    </ModalWrapper>
  );
}

interface ModalBidangKedinasanProps {
  initialData: BidangKedinasanFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: BidangKedinasanFormData) => void;
}

export function ModalBidangKedinasan({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalBidangKedinasanProps) {
  const [form, setForm] = useState<BidangKedinasanFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof BidangKedinasanFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Bidang Kedinasan"
      subtitle="Perbarui data bidang kedinasan."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Ind Pengolahan"
        value={form.indPengolahan}
        onChange={(v) => setField("indPengolahan", v)}
        placeholder="-"
      />
      <FormInput
        label="Pertambangan"
        value={form.pertambangan}
        onChange={(v) => setField("pertambangan", v)}
        placeholder="-"
      />
      <FormInput
        label="Listrik/Gas/Air/Bersih"
        value={form.listrikGasAirBersih}
        onChange={(v) => setField("listrikGasAirBersih", v)}
        placeholder="-"
      />
      <FormInput
        label="Hotel &Resto"
        value={form.hotelResto}
        onChange={(v) => setField("hotelResto", v)}
        placeholder="-"
      />
      <FormInput
        label="Angkut&Trans"
        value={form.angkutTrans}
        onChange={(v) => setField("angkutTrans", v)}
        placeholder="-"
      />
      <FormInput
        label="Bangunan"
        value={form.bangunan}
        onChange={(v) => setField("bangunan", v)}
        placeholder="-"
      />
      <FormInput
        label="Pertanian"
        value={form.pertanian}
        onChange={(v) => setField("pertanian", v)}
        placeholder="-"
      />
      <FormInput
        label="Keuangan"
        value={form.keuangan}
        onChange={(v) => setField("keuangan", v)}
        placeholder="-"
      />
      <FormInput
        label="Laut"
        value={form.laut}
        onChange={(v) => setField("laut", v)}
        placeholder="-"
      />
      <FormInput
        label="Jasa"
        value={form.jasa}
        onChange={(v) => setField("jasa", v)}
        placeholder="-"
      />
    </ModalWrapper>
  );
}

interface ModalStatistikProperProps {
  initialData: StatistikProperFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: StatistikProperFormData) => void;
}

export function ModalStatistikProper({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalStatistikProperProps) {
  const [form, setForm] = useState<StatistikProperFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setRowField(
    tahun: number,
    key: keyof Omit<StatistikProperRow, "tahun">,
    value: string,
  ) {
    setForm((prev) => ({
      rows: prev.rows.map((r) =>
        r.tahun === tahun ? { ...r, [key]: value } : r,
      ),
    }));
  }

  return (
    <ModalWrapper
      title="Edit Statistik PROPER"
      subtitle="Perbarui data jumlah perusahaan PROPER per tahun."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      {form.rows.map((row) => (
        <div key={row.tahun} className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide">
            {row.tahun}
          </p>
          <div className="grid grid-cols-5 gap-2">
            {(["emas", "hijau", "biru", "merah", "hitam"] as const).map(
              (key) => (
                <FormInput
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  value={row[key]}
                  onChange={(v) => setRowField(row.tahun, key, v)}
                  placeholder="0"
                />
              ),
            )}
          </div>
        </div>
      ))}
    </ModalWrapper>
  );
}

interface ModalLokasiPemdaProps {
  initialData: LokasiPemdaFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: LokasiPemdaFormData) => void;
}

export function ModalLokasiPemda({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalLokasiPemdaProps) {
  const [form, setForm] = useState<LokasiPemdaFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof LokasiPemdaFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Lokasi"
      subtitle="Perbarui data lokasi PEMDA."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Kota/Kabupaten"
        value={form.kotaKabupaten}
        onChange={(v) => setField("kotaKabupaten", v)}
        placeholder="Contoh: Kota Bekasi"
      />
      <FormInput
        label="Provinsi"
        value={form.provinsi}
        onChange={(v) => setField("provinsi", v)}
        placeholder="Contoh: Jawa Barat"
      />
      <FormInput
        label="Alamat"
        value={form.alamat}
        onChange={(v) => setField("alamat", v)}
        placeholder="Jl. Contoh No. 123"
      />
    </ModalWrapper>
  );
}

interface ModalInstansiDaerahProps {
  initialData: InstansiDaerahFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InstansiDaerahFormData) => void;
}

export function ModalInstansiDaerah({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInstansiDaerahProps) {
  const [form, setForm] = useState<InstansiDaerahFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InstansiDaerahFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Instansi Daerah"
      subtitle="Perbarui data instansi daerah."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Instansi"
        value={form.instansi}
        onChange={(v) => setField("instansi", v)}
        placeholder="Contoh: Dinas Pendidikan"
      />
      <FormInput
        label="Kode"
        value={form.kode}
        onChange={(v) => setField("kode", v)}
        placeholder="Contoh: 001"
      />
    </ModalWrapper>
  );
}

interface ModalInformasiInstansiProps {
  initialData: InformasiInstansiFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InformasiInstansiFormData) => void;
}

export function ModalInformasiInstansi({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInformasiInstansiProps) {
  const [form, setForm] = useState<InformasiInstansiFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InformasiInstansiFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Informasi Instansi"
      subtitle="Perbarui data informasi instansi."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Tender 1"
        value={form.tender1}
        onChange={(v) => setField("tender1", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Tender 2"
        value={form.tender2}
        onChange={(v) => setField("tender2", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Tender 3"
        value={form.tender3}
        onChange={(v) => setField("tender3", v)}
        placeholder="Belum ada data"
      />
      <FormTextarea
        label="Keterangan"
        value={form.keterangan}
        onChange={(v) => setField("keterangan", v)}
      />
    </ModalWrapper>
  );
}

interface ModalTrainingProps {
  initialData: TrainingFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: TrainingFormData) => void;
}

export function ModalTraining({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalTrainingProps) {
  const [form, setForm] = useState<TrainingFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof TrainingFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Training"
      subtitle="Perbarui data training."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormTextarea
        label="Kebutuhan Training"
        value={form.kebutuhanTraining}
        onChange={(v) => setField("kebutuhanTraining", v)}
      />
      <FormTextarea
        label="Yang Pernah Diikuti"
        value={form.yangPernahDiikuti}
        onChange={(v) => setField("yangPernahDiikuti", v)}
      />
      <FormTextarea
        label="Fasilitas"
        value={form.fasilitas}
        onChange={(v) => setField("fasilitas", v)}
      />
    </ModalWrapper>
  );
}

interface ModalPrioritasProps {
  initialData: PrioritasFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: PrioritasFormData) => void;
}

export function ModalPrioritas({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalPrioritasProps) {
  const [form, setForm] = useState<PrioritasFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof PrioritasFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }) as PrioritasFormData);
  }

  return (
    <ModalWrapper
      title="Edit Prioritas"
      subtitle="Perbarui data prioritas."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormSelect
        label="Prioritas MA/NN"
        value={form.prioritasMANN}
        onChange={(v) => setField("prioritasMANN", v)}
        options={[
          { label: "MA", value: "MA" },
          { label: "NN", value: "NN" },
        ]}
      />
      <FormInput
        label="Prioritas AE"
        value={form.prioritasAE}
        onChange={(v) => setField("prioritasAE", v)}
        placeholder="Belum ada data"
      />
    </ModalWrapper>
  );
}

interface ModalInstansiSekolahProps {
  initialData: InstansiSekolahFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InstansiSekolahFormData) => void;
}

export function ModalInstansiSekolah({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInstansiSekolahProps) {
  const [form, setForm] = useState<InstansiSekolahFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InstansiSekolahFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Instansi Sekolah"
      subtitle="Perbarui data instansi sekolah."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Instansi"
        value={form.instansi}
        onChange={(v) => setField("instansi", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Kode"
        value={form.kode}
        onChange={(v) => setField("kode", v)}
        placeholder="Belum ada data"
      />
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL LOKASI SEKOLAH
// ─────────────────────────────────────────────

interface ModalLokasiSekolahProps {
  initialData: LokasiSekolahFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: LokasiSekolahFormData) => void;
}

export function ModalLokasiSekolah({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalLokasiSekolahProps) {
  const [form, setForm] = useState<LokasiSekolahFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof LokasiSekolahFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Lokasi Sekolah"
      subtitle="Perbarui data lokasi sekolah."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Alamat"
        value={form.alamat}
        onChange={(v) => setField("alamat", v)}
        placeholder="Belum ada data"
      />
    </ModalWrapper>
  );
}

// ─────────────────────────────────────────────
// MODAL INFORMASI SEKOLAH DETAIL
// ─────────────────────────────────────────────

interface ModalInformasiSekolahDetailProps {
  initialData: InformasiSekolahDetailFormData;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: InformasiSekolahDetailFormData) => void;
}

export function ModalInformasiSekolahDetail({
  initialData,
  isSaving,
  onClose,
  onSave,
}: ModalInformasiSekolahDetailProps) {
  const [form, setForm] = useState<InformasiSekolahDetailFormData>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function setField(key: keyof InformasiSekolahDetailFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <ModalWrapper
      title="Edit Informasi Sekolah Detail"
      subtitle="Perbarui data informasi sekolah detail."
      onClose={onClose}
      onSave={() => onSave(form)}
      isSaving={isSaving}
    >
      <FormInput
        label="Pemilik"
        value={form.pemilik}
        onChange={(v) => setField("pemilik", v)}
        placeholder="Belum ada data"
      />
      <FormTextarea
        label="Fasilitas"
        value={form.fasilitas}
        onChange={(v) => setField("fasilitas", v)}
      />
      <FormInput
        label="Yayasan"
        value={form.yayasan}
        onChange={(v) => setField("yayasan", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Akreditasi"
        value={form.akreditasi}
        onChange={(v) => setField("akreditasi", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="Group"
        value={form.group}
        onChange={(v) => setField("group", v)}
        placeholder="Belum ada data"
      />
      <FormInput
        label="CP"
        value={form.cp}
        onChange={(v) => setField("cp", v)}
        placeholder="Belum ada data"
      />
      <FormTextarea
        label="Keterangan"
        value={form.keterangan}
        onChange={(v) => setField("keterangan", v)}
      />
    </ModalWrapper>
  );
}

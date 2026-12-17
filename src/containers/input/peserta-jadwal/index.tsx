"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import ConfirmModal from "@/components/base/confirm-modal";
import type { PesertaTrainingListItem } from "@/lib/types/input-peserta";
import { Can } from "@/components/base/can";
import { PindahSemuaTentatif } from "./components/pindah-semua-tentatif";
import { Download, Pencil, Users } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/app-layout";
import DaftarkanUjiModal from "./components/daftarkan-uji-modal";
import ModalTambahPeserta from "./components/modal-tambah-peserta";
import TableListPeserta from "./components/table-list-peserta";
import { CetakJadwal } from "./components/cetak-jadwal";
import TrainerHariModal from "@/components/dashboard/trainer-hari-modal";
import { useTablePageSize } from "@/hooks/use-table-page-size";
import { usePesertaJadwalManage } from "./manage";
import { urlBrosur } from "@/lib/types/judul-training";
import { usePrefixPegawai } from "@/hooks/use-prefix-pegawai";

const tanggal = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "–";

function PesertaJadwal({ noJadwal }: { noJadwal: string }) {
  const tampil = usePrefixPegawai();
  const href = `/input/${encodeURIComponent(noJadwal)}`;
  const router = useRouter();
  const [pageSize, setPageSize] = useTablePageSize();
  const m = usePesertaJadwalManage(noJadwal, pageSize);
  // Tandai/batalkan Final lewat konfirmasi dulu, tidak langsung kirim.
  const [calonFinal, setCalonFinal] = useState<PesertaTrainingListItem | null>(null);
  const [simpanFinal, setSimpanFinal] = useState(false);
  // Modal yang sama dengan yang dipakai kalender dashboard.
  const [trainerOpen, setTrainerOpen] = useState(false);
  const list = m.list;
  const jadwal = list.jadwal;
  const brosurUrl = urlBrosur(jadwal?.brosur ?? null);
  const menu = [
    { label: "Rekap Evaluasi", href: `${href}/rekap-evaluasi` },
    { label: "Rekap Nomor Sertifikat", href: `${href}/Recap` },
    {
      label: "Link Pengisian Data",
      href: `/pengumuman/${encodeURIComponent(noJadwal)}`,
    },
    { label: "Pindah Jadwal Peserta", href: `${href}/pindah-peserta` },
    { label: "Perusahaan Target", href: `${href}/perusahaan-target` },
  ];

  return (
    <AppLayout
      breadcrumbs={[
        { label: "Perusahaan", href: "/perusahaan" },
        { label: "Input Data" },
      ]}
    >
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          Kembali
        </button>
        {jadwal && (
          <section aria-label="Detail kegiatan" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
            <h1 className="mb-5 text-base font-semibold tracking-tight text-zinc-700">Detail Kegiatan</h1>
            <dl className="grid gap-x-6 gap-y-4 text-sm md:grid-cols-2 xl:grid-cols-3">
              {[
                { label: "No. Jadwal", value: jadwal.noJadwal },
                {
                  label: "Kode",
                  value: <>{jadwal.kodePelatihan}{jadwal.batch != null && <span className="mt-1 block text-[13px] text-zinc-500">{jadwal.kodePelatihan} Batch.{jadwal.batch}</span>}</>,
                },
                { label: "Tanggal", value: `${tanggal(jadwal.tglMulai)} s/d ${tanggal(jadwal.tglSelesai)}` },
                { label: "Metode", value: jadwal.metode },
                { label: "Lokasi/Hotel", value: jadwal.lokasiDetail || "–" },
                { label: "Kota", value: jadwal.kota },
                {
                  label: "Biaya",
                  value: <div className="space-y-1 tabular-nums">
                    <p>Online: Rp{jadwal.biayaOnline.toLocaleString("id-ID")}</p>
                    <p>Offline: Rp{jadwal.biayaOffline.toLocaleString("id-ID")}</p>
                    <p>Sertifikasi: {jadwal.biayaSertifikasi == null ? "–" : `Rp${jadwal.biayaSertifikasi.toLocaleString("id-ID")}`}</p>
                  </div>,
                },
                { label: "Judul", value: jadwal.judulLengkap },
                { label: "Status Jadwal", value: jadwal.status },
                {
                  label: "Catatan",
                  value: <div className="space-y-1">
                    <p>Trainer: {jadwal.trainer || "–"}</p>
                    {jadwal.catatan && <p className="whitespace-pre-wrap">{jadwal.catatan}</p>}
                  </div>,
                },
                {
                  label: "Peserta FIX",
                  value: jadwal.pesertaFix.length === 0 ? null : (
                    <div className="space-y-1 text-zinc-600 tabular-nums">
                      {jadwal.pesertaFix.map((b) => (
                        <div key={b.jenis} className="flex flex-wrap gap-x-4 gap-y-1">
                          <span className="text-zinc-500">{b.jenis}</span>
                          <span>Online: <strong className="font-medium text-zinc-800">{b.online}</strong></span>
                          <span>Offline: <strong className="font-medium text-zinc-800">{b.offline}</strong></span>
                          {b.tanpaMetode > 0 && (
                            <span
                              title={jadwal.metode?.toLowerCase() === "hybrid"
                                ? "Jadwal hybrid: metode tiap peserta belum ditentukan"
                                : "Metode peserta kosong dan jadwalnya juga tidak punya metode"}
                            >
                              Tanpa metode: <strong className="font-medium text-amber-700">{b.tanpaMetode}</strong>
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ),
                },
              ].map(({ label, value }) => (
                <div key={label} className={`grid min-w-0 grid-cols-1 content-start items-start gap-1.5 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-3 ${label === "Judul" ? "xl:col-span-2" : ""}`}>
                  <dt className="font-medium leading-6 text-zinc-600 sm:pt-2">{label}</dt>
                  <dd className="min-h-10 min-w-0 wrap-anywhere rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-normal leading-6 text-zinc-700">{value || "–"}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <nav aria-label="Menu jadwal" className="flex flex-wrap gap-2">
          {menu.map((item) => (
            <Fragment key={item.href}>
              <Link
                href={item.href}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 no-underline"
              >
                {item.label}
              </Link>
              {item.href === `${href}/pindah-peserta` && <Can modul="input" aksi="update">
                <PindahSemuaTentatif noJadwal={noJadwal} onSuccess={list.refetch} />
              </Can>}
            </Fragment>
          ))}
          {brosurUrl ? (
            <a
              href={brosurUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 no-underline"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Brosur
            </a>
          ) : (
            <button
              type="button"
              disabled
              title={jadwal ? "Brosur training belum tersedia" : "Data jadwal belum tersedia"}
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Brosur
            </button>
          )}
          <CetakJadwal noJadwal={noJadwal} />
          <button
            type="button"
            onClick={() => setTrainerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Alokasi Trainer
          </button>
          <Link
            href={`/training/jadwal/edit/${encodeURIComponent(noJadwal)}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 no-underline"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Jadwal
          </Link>
        </nav>
        {list.error && (
          <div role="alert" className="flex gap-3 text-sm text-red-700">
            <p>{list.error}</p>
            <button
              type="button"
              onClick={list.refetch}
              className="font-medium underline"
            >
              Coba lagi
            </button>
          </div>
        )}
        <TableListPeserta
          tipeTraining={jadwal?.tipe}
          data={list.rows}
          totalData={list.meta?.total ?? 0}
          currentPage={list.page}
          totalPages={Math.max(1, list.meta?.totalPages ?? list.page)}
          onPageChange={list.setPage}
          pageSize={list.limit}
          onPageSizeChange={setPageSize}
          onSearchChange={list.changeSearch}
          searchValue={list.search}
          isLoading={list.loading}
          onTambah={jadwal ? m.add : undefined}
          jenisTraining={jadwal?.jenisTraining}
          aksiHandlers={{
            onEdit: m.edit,
            onKonfirmasi: (p) => router.push(`${href}/konfirmasi/${p.id}`),
            onCetakKwitansi: (p) => router.push(`${href}/kwitansi/${p.id}`),
            onCetakInvoice: (p) => router.push(`${href}/invoice/${p.id}`),
            // Menandai Final membuka modal detail dulu supaya datanya bisa
            // diperiksa dan diperbaiki. Membatalkan Final tetap konfirmasi biasa.
            onPesertaFinal: (p) =>
              p.statusFinal ? setCalonFinal(p) : m.tinjauFinal(p),
            onDaftarkanUji: m.setPesertaUji,
          }}
        />
      </div>

      <ModalTambahPeserta
        isOpen={m.modal !== null}
        onClose={m.close}
        onSimpan={m.save}
        isLoading={m.loadingDetail || m.saving}
        isEditMode={m.modal === "edit" || m.modal === "final"}
        modeFinal={m.modal === "final"}
        pesertaId={m.detail?.id}
        initialData={m.initialForm}
        perusahaan={m.detail?.perusahaan}
        tanggalInvoice={m.detail?.tanggalInvoice}
        inputOleh={tampil(m.detail?.pegawaiInput) || undefined}
        tanggalInput={m.detail?.tglInput?.split("T")[0]}
        updateOleh={
          tampil(m.detail?.pegawaiUpdate) ||
          (m.detail?.biodataTglIsi ? "peserta" : undefined)
        }
        tanggalUpdate={m.detail?.tglUpdate?.split("T")[0]}
        bolehEdit={m.detail?.bolehEdit ?? true}
        bolehUbahPerusahaan={m.detail?.bolehUbahPerusahaan ?? false}
        tipeTraining={jadwal?.tipe}
      />
      <DaftarkanUjiModal
        open={Boolean(m.pesertaUji)}
        onClose={() => {
          if (!m.registering) m.setPesertaUji(null);
        }}
        onSubmit={m.daftarUji}
        namaPeserta={m.pesertaUji?.nama}
        isLoading={m.registering}
      />
      <ConfirmModal
        isOpen={Boolean(calonFinal)}
        title={calonFinal?.statusFinal ? "Batalkan Peserta Final" : "Tandai Peserta Final"}
        message={
          calonFinal?.statusFinal
            ? `Batalkan status Final untuk ${calonFinal.nama}?`
            : `Tandai ${calonFinal?.nama ?? "peserta ini"} sebagai Peserta Final?`
        }
        loading={simpanFinal}
        onCancel={() => {
          if (!simpanFinal) setCalonFinal(null);
        }}
        onConfirm={async () => {
          if (!calonFinal) return;
          setSimpanFinal(true);
          try {
            await m.toggleFinal(calonFinal);
          } finally {
            setSimpanFinal(false);
            setCalonFinal(null);
          }
        }}
      />
      <TrainerHariModal
        noJadwal={noJadwal}
        judulFallback={jadwal?.judulLengkap ?? ""}
        open={trainerOpen}
        onOpenChange={setTrainerOpen}
      />
    </AppLayout>
  );
}

export default function PesertaJadwalContainer() {
  const { id } = useParams<{ id: string }>();
  return <PesertaJadwal key={id} noJadwal={id} />;
}

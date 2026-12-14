// components/(form)/card-detail-perusahaan.tsx
"use client";

import { useRouter } from "next/navigation";
import { AlignCenter, ArrowLeft, Pencil } from "lucide-react";
import type { ReactNode } from "react";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type AkunStatus = "MA" | "MU" | "AM" | "-";

/** Satu langkah alih tangan pada satu bidang. */
export interface LangkahAkses {
  /**
   * Nama pegawai, atau kode dua huruf kalau pegawainya tidak ada di sistem.
   * null berarti pada langkah ini bidangnya tidak dipegang siapa pun.
   */
  nama: string | null;
  /**
   * Status akun saat nama kosong: MA/MU/AM/-. Ditampilkan apa adanya supaya
   * riwayatnya terbaca sama seperti kolom acc di CRM lama.
   */
  status: AkunStatus;
  /** Tanggal mulai (ISO). null kalau sumbernya memang tidak punya tanggal. */
  tanggal: string | null;
}

export interface AkunItem {
  status: AkunStatus;
  /** Pemegang sekarang. null berarti bidangnya sedang kosong. */
  pemegang: LangkahAkses | null;
  /** Langkah sebelumnya, terbaru lebih dulu. Tidak termasuk pemegang sekarang. */
  riwayat: LangkahAkses[];
}

export interface AkunGroup {
  env: AkunItem;
  csr: AkunItem;
  tsm: AkunItem;
  epm: AkunItem;
}

interface CardDetailPerusahaanProps {
  headerAction?: ReactNode;
  kode: string;
  idSimpel: string;
  inputBy: string;
  namaPerusahaan: string;
  akun: AkunGroup;
  onEdit?: () => void;
  isAdmin?: boolean;
}

// ─────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────

const BADGE_CONFIG = {
  env: {
    label: "ENV",
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    border: "border-emerald-200",
    align: "center",
  },
  csr: {
    label: "CSR",
    bg: "bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  tsm: {
    label: "TSM",
    bg: "bg-purple-100",
    text: "text-purple-700",
    border: "border-purple-200",
  },
  epm: {
    label: "EPM",
    bg: "bg-amber-100",
    text: "text-amber-700",
    border: "border-amber-200",
  },
} as const;

type BadgeKey = keyof typeof BADGE_CONFIG;

// ─────────────────────────────────────────────
// SUB COMPONENT — Akun Column
// ─────────────────────────────────────────────

/**
 * "4 Agu 2026". CRM lama menulisnya sebagai "CF260804"; di sini kode dan
 * tanggalnya dipisah supaya terbaca.
 */
function tanggalPendek(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function AkunColumn({ type, item }: { type: BadgeKey; item: AkunItem }) {
  const config = BADGE_CONFIG[type];
  const tglSekarang = tanggalPendek(item.pemegang?.tanggal ?? null);

  return (
    <div className="flex-1 min-w-0">
      <div className={`${config.bg} ${config.border} border rounded-md px-3 py-1.5 mb-2`}>
        <span className={`text-[11px] tracking-widest uppercase block text-center ${config.text}`}>
          {config.label}
        </span>
      </div>

      {/* Pemegang sekarang */}
      <div className="px-1">
        {item.pemegang?.nama ? (
          <>
            <p className="truncate text-xs font-semibold text-zinc-700" title={item.pemegang.nama}>
              {item.pemegang.nama}
            </p>
            <p className="text-[10px] text-zinc-400 tabular-nums">
              {tglSekarang ? (
                <>
                  sejak{" "}
                  <time dateTime={item.pemegang.tanggal ?? undefined}>{tglSekarang}</time>
                </>
              ) : (
                "tanggal tidak diketahui"
              )}
            </p>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold text-zinc-400">{item.status}</p>
            <p className="text-[10px] text-zinc-400 tabular-nums">
              {tglSekarang ? <>sejak {tglSekarang}</> : item.status}
            </p>
          </>
        )}

        {/* Riwayat. <details> dipakai supaya tidak perlu state atau pustaka. */}
        {item.riwayat.length > 0 && (
          <details className="group mt-1.5">
            <summary className="cursor-pointer list-none text-[10px] text-zinc-400 hover:text-zinc-600">
              Riwayat ({item.riwayat.length})
              <span className="ml-0.5 inline-block transition-transform group-open:rotate-90">›</span>
            </summary>
            <ol className="mt-1 space-y-0.5 border-l border-zinc-200 pl-2">
              {item.riwayat.map((l, i) => {
                const tgl = tanggalPendek(l.tanggal);
                return (
                  <li key={i} className="flex items-baseline justify-between gap-1.5 text-[10px]">
                    <span className={`truncate ${l.nama ? "text-zinc-500" : "text-zinc-400 font-medium"}`}>
                      {l.nama ?? l.status}
                    </span>
                    <time
                      dateTime={l.tanggal ?? undefined}
                      className="shrink-0 text-zinc-400 tabular-nums"
                    >
                      {tgl ?? "–"}
                    </time>
                  </li>
                );
              })}
            </ol>
          </details>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────

export default function CardDetailPerusahaan({
  headerAction,
  kode,
  idSimpel,
  inputBy,
  namaPerusahaan,
  akun,
  onEdit,
  isAdmin = false,
}: CardDetailPerusahaanProps) {
  const router = useRouter();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>
        {headerAction}
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5">
          {/* Top row — meta + edit */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] text-zinc-400">
                Kode <span className="font-semibold text-zinc-600">{kode}</span>
              </span>
              <div className="w-px h-3 bg-zinc-200" />
              <span className="text-[11px] text-zinc-400">
                ID Simpel{" "}
                <span className="font-semibold text-zinc-600">{idSimpel}</span>
              </span>
              <div className="w-px h-3 bg-zinc-200" />
              <span className="text-[11px] text-zinc-400">
                Input by{" "}
                <span className="font-semibold text-zinc-600">{inputBy}</span>
              </span>
            </div>

            {isAdmin && (
              <>
                {onEdit && (
                  <button
                    onClick={onEdit}
                    className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-medium transition-colors shrink-0"
                  >
                    Edit <Pencil className="w-3 h-3" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Nama perusahaan */}
          <h2 className="text-lg font-bold text-zinc-800 mb-5">
            {namaPerusahaan}
          </h2>

          {/* Akun grid */}
          <div className="flex gap-4">
            {(Object.keys(BADGE_CONFIG) as BadgeKey[]).map((key) => (
              <AkunColumn key={key} type={key} item={akun[key]} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

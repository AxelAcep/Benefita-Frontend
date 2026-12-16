"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Activity,
  Users,
  GraduationCap,
  ChartColumnIncreasing,
  Leaf,
  UserCog,
  Settings,
  LogOut,
  ChevronDown,
  TextCursorInput,
  X,
  FileText,
  Database,
  ShieldCheck,
  BadgeCheck,
} from "lucide-react";
import { Icons } from "@/assets";
// Tambah useAuth di import
import { useAuth } from "@/context/AuthContext";
import { usePermission } from "@/context/PermissionContext";
import { useSidebar } from "@/context/SidebarContext";

// Di dalam component Sidebar(), tambah:
// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface NavChild {
  label: string;
  href: string;
  children?: NavChild[]; // ✅ support nested
}

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: NavChild[];
  /** Modul pada matriks izin; menu disembunyikan kalau tidak punya read. */
  modul?: string;
}

// ---------------------------------------------------------------------------
// Nav Items
// ---------------------------------------------------------------------------

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    modul: "dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Perusahaan",
    modul: "perusahaan",
    icon: Building2,
    children: [
      {
        label: "Daftar Perusahaan Bersertifikat BNSP",
        href: "/perusahaan/bnsp",
      },
      {
        label: "Daftar Perusahaan Kantor Pusat",
        href: "/perusahaan/kantor-pusat",
      },
      { label: "Daftar Perusahaan TBK", href: "/perusahaan/tbk" },
      { label: "Daftar Perusahaan PROPER", href: "/perusahaan/proper" },
      { label: "Daftar Perusahaan ISO", href: "/perusahaan/iso" },
      { label: "Daftar Perusahaan Customer", href: "/perusahaan/customer" },
      { label: "Daftar Perusahaan Prioritas", href: "/perusahaan/prioritas" },
      { label: "Daftar Perusahaan ENV : MA", href: "/perusahaan/env-ma" },
      { label: "Daftar Perusahaan Vendor", href: "/perusahaan/vendor" },
      {
        label: "Daftar Perusahaan Per. berdasarkan Alamat",
        href: "/perusahaan/berdasarkan-alamat",
      },
      { label: "Daftar Jabatan Teknis", href: "/perusahaan/jabatan-teknis" },
      { label: "Kebutuhan Training", href: "/perusahaan/kebutuhan-training" },
    ],
  },
  {
    label: "BDO & Aktivitas",
    modul: "bdo",
    icon: Activity,
    children: [
      { label: "Akun Perusahaan (BDO)", href: "/bdo/akun-perusahaan" },
      { label: "Pengiriman Brosur (POS)", href: "/bdo/pengiriman-brosur" },
      { label: "Rekap Aktifitas Harian", href: "/bdo/rekap-aktifitas-harian" },
      { label: "Rekap Kontrak Bulanan", href: "/bdo/rekap-aktifitas-bulanan" },
      { label: "ASAP / Daftar ASAP", href: "/bdo/asap" },
      { label: "Tugas", href: "/bdo/tugas" },
      {
        label: "Aset Marketing",
        href: "/bdo/aset-marketing",
        children: [
          {
            label: "Whatsapp Story",
            href: "/bdo/aset-marketing/whatsapp-story",
          },
          {
            label: "Email Blasting Bulan Ini",
            href: "/bdo/aset-marketing/email-blasting-bulan-ini",
          },
          {
            label: "Email Blasting Bulan Depan",
            href: "/bdo/aset-marketing/email-blasting-bulan-depan",
          },
          {
            label: "Email Blasting Bulan Depan (Prioritas)",
            href: "/bdo/aset-marketing/email-blasting-bulan-depan-prioritas",
          },
        ],
      },
    ],
  },
  {
    label: "Peserta & Sertifikasi",
    modul: "peserta",
    icon: Users,
    children: [
      { label: "Peserta Final", href: "/peserta/final" },
      { label: "pemegang sertifikat BNSP", href: "/peserta/sertifikat-bnsp" },
      {
        label: "Daftar Permintaan Peserta (Offline)",
        href: "/peserta/permintaan-offline",
      },
      { label: "Daftar Peserta (Bulanan)", href: "/peserta/bulanan" },
      { label: "Daftar Peserta FIX (Bulanan)", href: "/peserta/fix" },
      { label: "Daftar Peserta Cancle (Bulanan)", href: "/peserta/cancle" },
      { label: "Rekap Peserta per AE", href: "/peserta/rekap-ae" },
      { label: "Rekap Peserta per Customer", href: "/peserta/rekap-customer" },
      {
        label: "Rekap Peserta Reguler (Tahunan)",
        href: "/peserta/rekap-tahunan",
      },
      {
        label: "Rekap Pelatihan Running (Tahunan)",
        href: "/peserta/rekap-pelatihan",
      },
      { label: "Data Peserta Uji (LSP)", href: "/peserta/data-uji" },
      {
        label: "Data Peserta Uji + Pelatihan (LSP)",
        href: "/peserta/data-uji-pelatihan",
      },
    ],
  },
  // {
  //   label: "INPUT",
  //   icon: TextCursorInput,
  //   href: "/input/PELCLGJOGF",
  // },
  {
    label: "Accounting",
    modul: "accounting",
    icon: ChartColumnIncreasing,
    children: [
      { label: "Beranda", href: "/accounting/beranda" },
      {
        label: "Finance Module",
        href: "/accounting/jurnal-keuangan",
        children: [
          { label: "Master Akun", href: "/accounting/akun" },
          {
            label: "Pengeluaran & Pemasukan",
            href: "/accounting/pengeluaran-pemasukan",
          },
          { label: "Jurnal Keuangan", href: "/accounting/jurnal-keuangan" },
          { label: "Import Jurnal Keuangan", href: "/accounting/import-jurnal" },
          { label: "Buku Besar", href: "/accounting/buku-besar" },
          { label: "Neraca Saldo", href: "/accounting/neraca-saldo" },
          { label: "Laporan Laba Rugi", href: "/accounting/laba-rugi" },
          { label: "Laporan Laba Rugi Rinci", href: "/accounting/laba-rugi-rinci" },
          { label: "Neraca", href: "/accounting/neraca-baru" },
          { label: "Laporan Arus Kas", href: "/accounting/arus-kas" },
          { label: "Kas dan Bank", href: "/accounting/kas-bank" },
        ],
      },
      { label: "Pendapatan", href: "/accounting/pendapatan" },
      // { label: "Neraca 2023", href: "/accounting/neraca2023" },
      { label: "Jurnal Keuangan (Lama)", href: "/accounting/neraca" },
      { label: "Laporan Laba Rugi 2023", href: "/accounting/laba-rugi-2023" },
      { label: "Laporan Hasil Usaha", href: "/accounting/hasil-usaha" },
      { label: "Piutang", href: "/accounting/piutang" },
      {
        label: "Daftar Invoice/Kwitansi Pelatihan",
        href: "/accounting/ik-pelatihan",
      },
      {
        label: "Daftar Invoice/Kwitansi Non-Pelatihan",
        href: "/accounting/ik-non-pelatihan",
      },
      {
        label: "Rekap Pengiriman dan Bupot Pajak",
        href: "/accounting/bupot-pajak",
      },
      {
        label: "List UMK",
        href: "/accounting/umk",
      },
      {
        label: "Daftar Karyawan",
        href: "/accounting/karyawan",
      },
    ],
  },
  {
    label: "Dokumen",
    modul: "dokumen",
    icon: FileText,
    children: [
      { label: "Permintaan Nomor Surat (Umum)", href: "/dokumen/umum" },
      {
        label: "Permintaan Nomor Surat (Marketing)",
        href: "/dokumen/marketing",
      },
      {
        label: "Permintaan Nomor Surat (LSP)",
        href: "/dokumen/lsp",
      },
    ],
  },
  {
    label: "Training",
    modul: "training",
    icon: GraduationCap,
    children: [
      { label: "Kebutuhan Training per Customer", href: "/training/customer" },
      { label: "Manajemen Berita", href: "/training/berita" },
      { label: "Manajemen Jadwal Training", href: "/training/jadwal" },
      { label: "Manajemen Judul Training", href: "/training/judul" },
      { label: "Manajemen Trainer", href: "/training/trainer" },
      { label: "Manajemen Hotel", href: "/training/hotel" },
      { label: "Pengajuan Judul Training", href: "/training/pengajuan-judul" },
    ],
  },
  {
    label: "LSP",
    modul: "training",
    icon: BadgeCheck,
    children: [
      { label: "Input TUK", href: "/training/tuk" },
      { label: "Input Asesor", href: "/training/asesor" },
      { label: "Peserta Uji", href: "/training/peserta-uji" },
      { label: "Laporan KLHK", href: "/training/laporan-klhk" },
      { label: "Daftar Asesi", href: "/training/daftar-asesi" },
      { label: "Daftar Asesi BK", href: "/training/daftar-asesi-bk" },
      { label: "Calon Peserta Uji", href: "/training/calon-peserta-uji" },
    ],
  },
  {
    label: "PROPER",
    modul: "perusahaan",
    href: "/proper",
    icon: Leaf,
  },
  {
    label: "Karyawan & Aktivitas",
    modul: "karyawan",
    icon: UserCog,
    children: [
      { label: "Update Data", href: "/karyawan/update-data" },
      { label: "Daftar Login", href: "/karyawan/daftar-login" },
      { label: "Form Cuti", href: "/karyawan/form-cuti" },
      { label: "List Cuti", href: "/karyawan/list-cuti" },
    ],
  },
  {
    label: "Database",
    modul: "database",
    href: "/database",
    icon: Database,
  },
  {
    label: "Pengaturan",
    modul: "pengaturan",
    icon: ShieldCheck,
    children: [
      { label: "Hak Akses", href: "/pengaturan/hak-akses" },
      { label: "Jadwal & Flyer", href: "/pengaturan/materi" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Sidebar() {
  const pathname = usePathname();
  const { logout: handleLogout } = useAuth();
  const { permissions } = usePermission();

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    if (typeof window !== "undefined") {
      try {
        return JSON.parse(localStorage.getItem("openMenus") || "{}");
      } catch {
        return {};
      }
    }
    return {};
  });

  const { desktopOpen, mobileOpen, close } = useSidebar();

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, close]);

  useEffect(() => {
    localStorage.setItem("openMenus", JSON.stringify(openMenus));
  }, [openMenus]);

  function toggleMenu(key: string, siblings: string[]) {
    setOpenMenus((prev) => {
      const next: Record<string, boolean> = { ...prev };
      siblings.forEach((s) => {
        next[s] = false;
      });
      next[key] = !prev[key];
      return next;
    });
  }

  function isActive(href?: string) {
    if (!href) return false;
    return pathname === href || pathname.startsWith(href + "/");
  }

  function isParentActive(item: NavItem) {
    if (item.href) return isActive(item.href);
    return item.children?.some((c) => isChildActive(c)) ?? false;
  }

  // ✅ Rekursif: cek apakah child atau sub-child-nya ada yang aktif
  function isChildActive(child: NavChild): boolean {
    if (isActive(child.href)) return true;
    return child.children?.some((sc) => isChildActive(sc)) ?? false;
  }

  // ✅ Render child — bisa punya sub-children (1 level nested)
  function renderChild(
    child: NavChild,
    siblingKeys: string[],
    onLinkClick?: () => void,
  ) {
    const hasSubChildren = child.children && child.children.length > 0;
    const childActive = isChildActive(child);

    // Key unik pakai href supaya tidak konflik antar parent
    const menuKey = child.href;
    const isOpen = openMenus[menuKey] ?? childActive;

    if (!hasSubChildren) {
      return (
        <Link
          key={child.href}
          href={child.href}
          onClick={onLinkClick}
          prefetch={false}
          className={`block no-underline px-2 py-1.5 text-xs rounded ${
            isActive(child.href)
              ? "text-emerald-600 font-medium"
              : "text-zinc-500 hover:text-emerald-600"
          }`}
        >
          {child.label}
        </Link>
      );
    }

    return (
      <div key={child.href}>
        {/* Header sub-menu — bisa diklik untuk expand */}
        <button
          onClick={() => toggleMenu(menuKey, siblingKeys)}
          className={`w-full flex items-center justify-between px-2 py-1.5 text-xs rounded ${
            childActive
              ? "text-emerald-600 font-medium"
              : "text-zinc-500 hover:text-emerald-600"
          }`}
        >
          <span>{child.label}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform flex-shrink-0 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Sub-children */}
        {isOpen && (
          <div className="ml-3 pl-3 border-l border-zinc-100 space-y-0.5 mt-0.5">
            {child.children!.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                onClick={onLinkClick}
                prefetch={false}
                className={`block no-underline px-2 py-1.5 text-[11px] rounded ${
                  isActive(sub.href)
                    ? "text-emerald-600 font-medium"
                    : "text-zinc-400 hover:text-emerald-600"
                }`}
              >
                {sub.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const saved = localStorage.getItem("sidebarScroll");
    if (saved) nav.scrollTop = parseInt(saved, 10);

    function onScroll() {
      localStorage.setItem("sidebarScroll", String(nav!.scrollTop));
    }
    nav.addEventListener("scroll", onScroll);
    return () => nav.removeEventListener("scroll", onScroll);
  }, [desktopOpen, mobileOpen]);

  function NavContent({ onLinkClick }: { onLinkClick?: () => void }) {
    return (
      <>
        <nav
          ref={navRef}
          className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto"
        >
          {navItems.map((item) => {
            // Menu induk disembunyikan kalau modulnya tidak punya read.
            if (item.modul && permissions[item.modul]?.read !== true) {
              return null;
            }

            const Icon = item.icon;
            const active = isParentActive(item);
            const isOpen = openMenus[item.label] ?? active;

            if (!item.children) {
              return (
                <Link
                  key={item.label}
                  href={item.href!}
                  onClick={onLinkClick}
                  prefetch={false}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium no-underline ${
                    active
                      ? "bg-emerald-50 text-emerald-600"
                      : "text-zinc-600 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <div key={item.label}>
                <button
                  onClick={() =>
                    toggleMenu(
                      item.label,
                      navItems.filter((i) => i.children).map((i) => i.label),
                    )
                  }
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                    active
                      ? "bg-emerald-50 text-emerald-600"
                      : "text-zinc-600 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="mt-0.5 ml-3 pl-3 border-l border-zinc-200 space-y-0.5">
                    {item.children.map((child) =>
                      renderChild(
                        child,
                        item
                          .children!.filter((c) => c.children)
                          .map((c) => c.href),
                        onLinkClick,
                      ),
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-zinc-200 space-y-0.5">
          <Link
            href="/karyawan/profil"
            onClick={onLinkClick}
            className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-600 hover:text-emerald-600 no-underline"
            prefetch={false}
          >
            <Settings className="w-4 h-4" />
            <span>Pengaturan</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-600 hover:text-red-500"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Desktop */}
      {desktopOpen && <aside id="desktop-sidebar" aria-label="Navigasi utama" className="hidden md:flex flex-col fixed left-0 top-0 z-40 h-screen w-[220px] bg-white">
        <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-4">
          <div className="w-full max-w-[10rem]">
            <Image
              src={Icons.BenefitaText}
              alt="logo"
              className="w-full h-auto object-contain"
              priority
            />
          </div>
          <button type="button" onClick={close} aria-label="Tutup sidebar" className="shrink-0 rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-emerald-600">
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        {/* Tanpa onLinkClick: di desktop sidebar tetap terbuka setelah
            pindah menu. Yang menutupnya hanya tombol X di atas. */}
        <NavContent />
      </aside>}

      {/* Mobile */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={close}
          />
          <aside id="mobile-sidebar" aria-label="Navigasi utama" className="fixed left-0 top-0 h-screen w-[220px] bg-white z-50 flex flex-col md:hidden">
            <button
              type="button"
              aria-label="Tutup sidebar"
              onClick={close}
              className="self-end p-3"
            >
              <X className="w-5 h-5" />
            </button>
            <NavContent onLinkClick={close} />
          </aside>
        </>
      )}
    </>
  );
}

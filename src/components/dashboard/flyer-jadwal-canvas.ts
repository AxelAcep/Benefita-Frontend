/**
 * Menggambar flyer "Jadwal Training" di canvas 2048×3072, meniru flyer
 * yang selama ini dibuat manual. Latar header/footer (public/flyer) adalah
 * potongan flyer asli yang teks dinamisnya sudah dihapus; periode, bulan di
 * kalender, tabel, dan pil kontak digambar di sini.
 */
import type { FlyerJadwalItem } from "@/lib/services/dashboard.service";

const W = 2048;
const H = 3072;
const HEADER_H = 859;
const FOOTER_Y = 2750;
const SANS = "Arial, 'Liberation Sans', Helvetica, sans-serif";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const WARNA_NOMOR = ["#2dbe31", "#1fa5d8", "#8bc24a", "#ff9700", "#9c28b1"];

// Batas kolom tabel, diukur dari flyer asli.
const KOLOM = { no: [72, 165], training: [167, 1308], tanggal: [1310, 1690], lokasi: [1692, 1976] } as const;

const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m: m - 1, d };
};
const dd = (n: number) => String(n).padStart(2, "0");

export function labelPeriode(dari: string, sampai: string) {
  const a = parse(dari), b = parse(sampai);
  const awal = `${BULAN_PENDEK[a.m]} ${a.y}`, akhir = `${BULAN_PENDEK[b.m]} ${b.y}`;
  return awal === akhir ? awal : `${awal} - ${akhir}`;
}

function labelTanggal(mulai: string, selesai: string | null) {
  const a = parse(mulai);
  if (!selesai || selesai === mulai) return `${dd(a.d)} ${BULAN[a.m]} ${a.y}`;
  const b = parse(selesai);
  if (a.y === b.y && a.m === b.m) return `${dd(a.d)} - ${dd(b.d)} ${BULAN[b.m]} ${b.y}`;
  if (a.y === b.y) return `${dd(a.d)} ${BULAN_PENDEK[a.m]} - ${dd(b.d)} ${BULAN_PENDEK[b.m]} ${b.y}`;
  return `${dd(a.d)} ${BULAN_PENDEK[a.m]} ${a.y} - ${dd(b.d)} ${BULAN_PENDEK[b.m]} ${b.y}`;
}

const labelUji = (s: string) => {
  const u = parse(s);
  return `✔ Uji: ${dd(u.d)} ${BULAN_PENDEK[u.m]} ${u.y}`;
};

function barisLokasi(item: FlyerJadwalItem) {
  const m = item.metode.toLowerCase();
  const baris: string[] = [];
  if (!m.includes("online")) baris.push(`🏢 Offline : ${item.kota}`);
  if (m.includes("online") || m.includes("hybrid")) baris.push("💻 Online : Zoom Meeting");
  return baris;
}

function bungkus(ctx: CanvasRenderingContext2D, teks: string, lebar: number) {
  const kata = teks.split(" ");
  const baris: string[] = [];
  let kini = "";
  for (const k of kata) {
    const coba = kini ? `${kini} ${k}` : k;
    if (kini && ctx.measureText(coba).width > lebar) {
      baris.push(kini);
      kini = k;
    } else kini = coba;
  }
  if (kini) baris.push(kini);
  return baris;
}

function muatGambar(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    img.src = src;
  });
}

/** Teks dengan lebar tetap: ukuran font disesuaikan sampai pas. */
function pasLebar(ctx: CanvasRenderingContext2D, teks: string, font: (px: number) => string, lebar: number, maks: number) {
  ctx.font = font(100);
  const px = Math.min(maks, (100 * lebar) / ctx.measureText(teks).width);
  ctx.font = font(px);
}

export interface FlyerInput {
  jadwal: FlyerJadwalItem[];
  periode: { dari: string; sampai: string };
  kontak: { nama: string; phone: string };
  /** Nomor baris pertama. Dipakai agar penomoran lanjut antar halaman: 1, 26, 51, … */
  mulaiNomor?: number;
}

export async function gambarFlyer(canvas: HTMLCanvasElement, { jadwal, periode, kontak, mulaiNomor = 1 }: FlyerInput) {
  const [header, footer] = await Promise.all([muatGambar("/flyer/header.jpg"), muatGambar("/flyer/footer.jpg")]);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak didukung browser ini.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(header, 0, 0, W, HEADER_H);
  ctx.drawImage(footer, 0, FOOTER_Y, W, H - FOOTER_Y);

  // Periode di bawah tulisan TRAINING.
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 4;
  ctx.fillStyle = "#f5b400";
  pasLebar(ctx, labelPeriode(periode.dari, periode.sampai), (px) => `${px}px 'Times New Roman', 'Liberation Serif', Times, serif`, 860, 90);
  ctx.fillText(labelPeriode(periode.dari, periode.sampai), 594, 645);

  // Bulan & tahun di halaman kalender.
  const awal = parse(periode.dari);
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "#2dbe31";
  ctx.font = `69px ${SANS}`;
  ctx.fillText(BULAN_PENDEK[awal.m], 1412, 467);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#10632f";
  pasLebar(ctx, String(awal.y), (px) => `900 ${px}px 'Arial Black', 'Arial', 'Liberation Sans', sans-serif`, 335, 150);
  ctx.fillText(String(awal.y), 1405, 592);
  ctx.restore();

  // Header tabel.
  const kepala: [keyof typeof KOLOM, string][] = [["no", "No"], ["training", "Training"], ["tanggal", "Tanggal & Uji"], ["lokasi", "📌 Lokasi"]];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const [k, label] of kepala) {
    const [x0, x1] = KOLOM[k];
    ctx.fillStyle = "#188754";
    ctx.fillRect(x0, 859, x1 - x0, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 29px ${SANS}`;
    ctx.fillText(label, (x0 + x1) / 2, 887);
  }

  // Ukur baris, lalu kecilkan semuanya bila tidak muat di ruang tabel.
  const atas = 916;
  const ruang = FOOTER_Y - 20 - atas;
  const ukur = (s: number) => {
    ctx.font = `bold ${25 * s}px ${SANS}`;
    return jadwal.map((item) => {
      const judul = bungkus(ctx, item.judul, KOLOM.training[1] - KOLOM.training[0] - 14 * s);
      const tinggiJudul = judul.length * 27 * s + 14 * s;
      const tinggiKanan = Math.max(barisLokasi(item).length, item.tglUji ? 2 : 1) * 26 * s;
      return { item, judul, tinggi: Math.max(tinggiJudul, tinggiKanan, 52 * s) + 14 * s };
    });
  };
  let s = 1;
  let baris = ukur(s);
  const total = () => baris.reduce((n, b) => n + b.tinggi + 3, 0);
  for (let i = 0; i < 20 && total() > ruang; i++) {
    s *= Math.max(0.85, ruang / total());
    baris = ukur(s);
  }

  let y = atas;
  baris.forEach(({ item, judul, tinggi }, i) => {
    const tengah = y + tinggi / 2;
    for (const [x0, x1] of Object.values(KOLOM)) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x0, y, x1 - x0, tinggi);
      ctx.strokeStyle = "#dddddd";
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + 1, y + 1, x1 - x0 - 2, tinggi - 2);
    }

    // Nomor dalam lingkaran berwarna.
    const cx = (KOLOM.no[0] + KOLOM.no[1]) / 2;
    const nomor = mulaiNomor + i;
    ctx.fillStyle = WARNA_NOMOR[(nomor - 1) % WARNA_NOMOR.length];
    ctx.beginPath();
    ctx.arc(cx, tengah, 25 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${31 * s}px ${SANS}`;
    ctx.fillText(String(nomor), cx, tengah + 1);

    // Judul + kode.
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const tinggiJudul = judul.length * 27 * s + 14 * s;
    let ty = tengah - tinggiJudul / 2 + 21 * s;
    ctx.fillStyle = "#111111";
    ctx.font = `bold ${25 * s}px ${SANS}`;
    for (const b of judul) {
      ctx.fillText(b, KOLOM.training[0] + 6 * s, ty);
      ty += 27 * s;
    }
    ctx.fillStyle = "#777777";
    ctx.font = `${13 * s}px ${SANS}`;
    ctx.fillText(item.kode, KOLOM.training[0] + 6 * s, ty - 10 * s);

    // Tanggal & uji.
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tx = (KOLOM.tanggal[0] + KOLOM.tanggal[1]) / 2;
    const tanggal = `📅 ${labelTanggal(item.tglMulai, item.tglSelesai)}`;
    ctx.fillStyle = "#111111";
    ctx.font = `bold ${25 * s}px ${SANS}`;
    if (item.tglUji) {
      ctx.fillText(tanggal, tx, tengah - 13 * s);
      ctx.fillStyle = "#666666";
      ctx.font = `${22 * s}px ${SANS}`;
      ctx.fillText(labelUji(item.tglUji), tx, tengah + 14 * s);
    } else {
      ctx.fillText(tanggal, tx, tengah);
    }

    // Lokasi.
    ctx.textAlign = "left";
    ctx.fillStyle = "#666666";
    ctx.font = `${21 * s}px ${SANS}`;
    const lokasi = barisLokasi(item);
    lokasi.forEach((teks, li) => {
      ctx.fillText(teks, KOLOM.lokasi[0] + 8 * s, tengah + (li - (lokasi.length - 1) / 2) * 26 * s);
    });

    y += tinggi + 3;
  });

  // Pil kontak di footer: "NAMA | NO HP", rata kanan seperti flyer asli.
  const kontakTeks = [kontak.nama.toUpperCase(), kontak.phone].filter(Boolean).join(" | ");
  if (kontakTeks) {
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#111111";
    pasLebar(ctx, kontakTeks, (px) => `bold ${px}px ${SANS}`, 480, 40);
    ctx.fillText(kontakTeks, 1890, 2997);
  }

  return { skala: s };
}

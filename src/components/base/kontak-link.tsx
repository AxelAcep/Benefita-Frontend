/**
 * Email dan nomor WhatsApp yang bisa diklik (BUG-003).
 *
 * CRM lama membuat keduanya bisa diklik; CRM baru menampilkannya sebagai
 * teks biasa. Tautan hanya dibuat bila nilainya lolos pemeriksaan — data
 * lama banyak yang berisi "-", ".", atau nomor yang terpotong, dan tautan
 * ke nomor rusak lebih menyesatkan daripada teks biasa.
 */

/**
 * Nomor Indonesia -> format wa.me (62xxxxxxxxxx), atau null kalau tidak
 * masuk akal.
 *
 *   "0811 1108 8804"  -> "6281111088804"
 *   "+62 811-1108"    -> "628111108"   (terlalu pendek -> null)
 *   "62811..."        -> apa adanya
 */
export function nomorWa(nilai: string | null | undefined): string | null {
  const digit = String(nilai ?? "").replace(/\D/g, "");
  if (!digit) return null;
  const n = digit.startsWith("0") ? `62${digit.slice(1)}` : digit.startsWith("8") ? `62${digit}` : digit;
  // Seluler Indonesia selalu 08xx, jadi bentuk bakunya 628 + 8..11 digit.
  // Syarat "628" sengaja, bukan "62": telepon kantor seperti 021-5551234
  // juga lolos jadi 62215551234 dan WhatsApp tidak bisa membukanya.
  return /^628\d{8,11}$/.test(n) ? n : null;
}

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Satu kolom kadang berisi beberapa email, dipisah spasi, koma, atau titik koma. */
export function daftarEmail(nilai: string | null | undefined): string[] {
  return String(nilai ?? "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter((s) => POLA_EMAIL.test(s));
}

const KOSONG = <span className="text-zinc-300">-</span>;

export function WaLink({ nilai }: { nilai: string | null | undefined }) {
  const teks = String(nilai ?? "").trim();
  if (!teks) return KOSONG;
  const n = nomorWa(teks);
  if (!n) return <>{teks}</>;
  return (
    <a
      href={`https://wa.me/${n}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-emerald-600 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
      title="Buka WhatsApp"
    >
      {teks}
    </a>
  );
}

export function EmailLink({ nilai }: { nilai: string | null | undefined }) {
  const teks = String(nilai ?? "").trim();
  if (!teks) return KOSONG;
  const email = daftarEmail(teks);
  if (email.length === 0) return <>{teks}</>;
  return (
    <span className="inline-flex flex-col gap-0.5">
      {email.map((e) => (
        <a
          key={e}
          href={`mailto:${e}`}
          className="text-emerald-600 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {e}
        </a>
      ))}
    </span>
  );
}

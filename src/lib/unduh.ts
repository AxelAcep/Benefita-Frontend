/** Unduh Blob sebagai file. */
export function unduhBlob(blob: Blob, nama: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface HalamanJpg {
  jpg: Uint8Array;
  /** Ukuran gambar dalam piksel. */
  w: number;
  h: number;
}

/** Canvas → JPEG (bytes + ukuran), untuk diunduh langsung atau dijadikan PDF. */
export async function canvasKeJpg(canvas: HTMLCanvasElement, kualitas = 0.92): Promise<HalamanJpg & { blob: Blob }> {
  const blob = await new Promise<Blob>((ok, gagal) =>
    canvas.toBlob((b) => (b ? ok(b) : gagal(new Error("Gagal membuat gambar."))), "image/jpeg", kualitas),
  );
  return { blob, jpg: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height };
}

/**
 * PDF minimal: tiap halaman berisi satu gambar JPEG selebar halaman
 * (JPEG disematkan apa adanya lewat /DCTDecode, tanpa library).
 * Lebar halaman `lebarPt` (default A4 = 595.28 pt), tinggi mengikuti rasio gambar.
 */
export function jpgKePdf(halaman: HalamanJpg[], lebarPt = 595.28): Blob {
  const enc = new TextEncoder();
  const bagian: Uint8Array[] = [];
  const offset: number[] = [];
  let pos = 0;
  const tulis = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    bagian.push(b);
    pos += b.length;
  };
  const obj = (n: number, isi: () => void) => {
    offset[n] = pos;
    tulis(`${n} 0 obj\n`);
    isi();
    tulis("\nendobj\n");
  };

  tulis("%PDF-1.4\n%âãÏÓ\n");
  const kids = halaman.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  obj(1, () => tulis("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => tulis(`<< /Type /Pages /Kids [${kids}] /Count ${halaman.length} >>`));
  halaman.forEach(({ jpg, w, h }, i) => {
    const p = 3 + i * 3;
    const L = lebarPt.toFixed(2);
    const T = ((lebarPt * h) / w).toFixed(2);
    obj(p, () =>
      tulis(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L} ${T}] ` +
          `/Resources << /XObject << /Im${i} ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`,
      ),
    );
    const gambar = `q ${L} 0 0 ${T} 0 0 cm /Im${i} Do Q`;
    obj(p + 1, () => tulis(`<< /Length ${gambar.length} >>\nstream\n${gambar}\nendstream`));
    obj(p + 2, () => {
      tulis(
        `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB ` +
          `/BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
      );
      tulis(jpg);
      tulis("\nendstream");
    });
  });

  const xref = pos;
  const jumlah = 3 + halaman.length * 3;
  tulis(
    `xref\n0 ${jumlah}\n0000000000 65535 f \n` +
      offset.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join(""),
  );
  tulis(`trailer\n<< /Size ${jumlah} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(bagian as BlobPart[], { type: "application/pdf" });
}

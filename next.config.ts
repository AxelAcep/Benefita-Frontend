import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sementara: jadwal tahunan memakai PDF jadi karena hasil generate masih
  // direvisi. Hapus redirect ini untuk kembali ke hasil generate. Selama
  // revisi, hasil generate tetap bisa dibuka lewat /jadwal-tahunan?tahun=2027.
  async redirects() {
    return [
      {
        source: "/jadwal-tahunan",
        missing: [{ type: "query", key: "tahun" }],
        destination: "/jadwal-tahunan/jadwal-2027.pdf",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;

import PermintaanSuratContainer from "@/containers/dokumen/permintaan-surat";

export const metadata = {
  title: "Permintaan Nomor Surat (Marketing)",
};

export default function Page() {
  return <PermintaanSuratContainer tipe="marketing" />;
}

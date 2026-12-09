import PenawaranContainer from "@/containers/database/penawaran";

export const metadata = {
  title: "Penawaran Sekolah",
};

export default function Page() {
  return <PenawaranContainer slug="sekolah" />;
}

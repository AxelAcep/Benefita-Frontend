import PenawaranContainer from "@/containers/database/penawaran";

export const metadata = {
  title: "Penawaran Instansi Daerah",
};

export default function Page() {
  return <PenawaranContainer slug="instansi-daerah" />;
}

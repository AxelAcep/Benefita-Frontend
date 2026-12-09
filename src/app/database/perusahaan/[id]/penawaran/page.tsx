import PenawaranContainer from "@/containers/database/penawaran";

export const metadata = {
  title: "Penawaran Perusahaan",
};

export default function Page() {
  return <PenawaranContainer slug="perusahaan" />;
}

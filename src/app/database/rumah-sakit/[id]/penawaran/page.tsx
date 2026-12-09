import PenawaranContainer from "@/containers/database/penawaran";

export const metadata = {
  title: "Penawaran Rumah Sakit",
};

export default function Page() {
  return <PenawaranContainer slug="rumah-sakit" />;
}

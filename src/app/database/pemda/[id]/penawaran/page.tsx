import PenawaranContainer from "@/containers/database/penawaran";

export const metadata = {
  title: "Penawaran Pemda",
};

export default function Page() {
  return <PenawaranContainer slug="pemda" />;
}

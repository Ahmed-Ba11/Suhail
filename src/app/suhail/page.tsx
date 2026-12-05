import { SuhailScreen } from "@/components/screens/suhail/SuhailScreen";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "سهيل" };

export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <SuhailScreen places={places} />
    </main>
  );
}

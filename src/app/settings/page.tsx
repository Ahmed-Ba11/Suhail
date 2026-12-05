import { Settings } from "@/components/screens/settings/Settings";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "ملفي — سهيل" };

// Saved places are ids on the phone; the server sends our own places to name them.
export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <Settings places={places} />
    </main>
  );
}

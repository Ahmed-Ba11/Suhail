import { Khutak } from "@/components/screens/khutak/Khutak";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "خطاك — سهيل" };

// Visits live only on the phone (localStorage); the server sends our own places to name them.
export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <Khutak places={places} />
    </main>
  );
}

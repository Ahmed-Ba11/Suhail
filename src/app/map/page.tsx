import { MapScreen } from "@/components/screens/map/MapScreen";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "الخريطة — سهيل" };

// Our own reviewed places (no Google details); positions come live on the client and are never stored.
export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <MapScreen places={places} />
    </main>
  );
}

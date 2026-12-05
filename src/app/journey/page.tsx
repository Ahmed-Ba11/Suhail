import { Suspense } from "react";
import { Journey } from "@/components/screens/journey/Journey";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "كمّل مشوارك — سهيل" };

export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <Suspense>
        <Journey places={places} />
      </Suspense>
    </main>
  );
}

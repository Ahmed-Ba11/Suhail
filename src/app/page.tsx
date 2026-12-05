import { Suspense } from "react";
import { Home } from "@/components/screens/home/Home";
import { dataset } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

// Our own reviewed places for the three cities (no Google details); the client keeps the chosen city's.
export default function Page() {
  const places = dataset().places.map(toPlaceVM);
  return (
    <main>
      <Suspense>
        <Home places={places} />
      </Suspense>
    </main>
  );
}

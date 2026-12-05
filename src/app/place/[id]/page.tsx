import { notFound } from "next/navigation";
import { PlacePage } from "@/components/screens/place/PlacePage";
import { dataset, getPlace } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";

export function generateStaticParams() {
  return dataset().places.map((p) => ({ id: p.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const p = getPlace((await params).id);
  return { title: p ? p.nameAr + " — سهيل" : "سهيل" };
}

// Our own reviewed data only (no Google details are stored or rendered here; live values come from the client).
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const p = getPlace((await params).id);
  if (!p) notFound();
  const d = toPlaceVM(p);
  const pool = dataset().places.filter((x) => x.city === p.city && x.category === p.category).map(toPlaceVM);
  return <main><PlacePage d={d} pool={pool} /></main>;
}

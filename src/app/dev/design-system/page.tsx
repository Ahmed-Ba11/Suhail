import { notFound } from "next/navigation";
import { DesignSystem } from "@/components/dev/DesignSystem";
import { placesInCity } from "@/lib/data/places";
import { devPagesAllowed } from "@/lib/dev-pages";
import { toPlaceVM } from "@/lib/view/place-vm";

export const metadata = { title: "نظام التصميم — سهيل", robots: { index: false } };

/** Internal catalogue of every UI component and state. 404 in production unless SUHAIL_DEV_PAGES=1 (E2E snapshots). */
export default function Page() {
  if (!devPagesAllowed()) notFound();
  const vms = placesInCity("riyadh").map(toPlaceVM);
  const full = vms.find((v) => v.spend && v.hours && v.nav && v.gpid && v.img && v.items.length) ?? vms[0]!;
  return <DesignSystem full={full} />;
}

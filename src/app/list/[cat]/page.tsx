import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryList } from "@/components/screens/list/CategoryList";
import { dataset } from "@/lib/data/places";
import { CATEGORIES } from "@/lib/data/raw-schema";
import type { Category } from "@/lib/data/types";
import { CATS } from "@/lib/view/cats";
import { toPlaceVM } from "@/lib/view/place-vm";

const isCat = (c: string): c is Category => (CATEGORIES as readonly string[]).includes(c);

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ cat }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  return { title: isCat(cat) ? CATS[cat].t + " — سهيل" : "سهيل" };
}

// Our own reviewed places of this category in the three cities (no Google details); the client keeps the chosen city's.
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  if (!isCat(cat)) notFound();
  const places = dataset().places.map(toPlaceVM).filter((p) => p.cat === cat);
  return (
    <main>
      <Suspense>
        <CategoryList cat={cat} places={places} />
      </Suspense>
    </main>
  );
}

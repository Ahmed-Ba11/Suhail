"use client";
/**
 * App-wide chrome: the glass tab bar on the five top-level screens, the toast region, and a silent location read
 * when the permission was granted on an earlier visit (never a prompt here).
 */
import { TabBar } from "glisse";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon, Toaster } from "@/components/ui";
import { probeLocation, resetStartForCity } from "@/lib/client/location";
import { useStore } from "@/lib/client/store";

const TABS = [
  { value: "/", label: "الرئيسية", icon: <Icon name="home" /> },
  { value: "/map", label: "الخريطة", icon: <Icon name="map" /> },
  { value: "/suhail", label: "سهيل", icon: <img className="tb-star" src="/img/suhail-star.png" alt="" width={36} height={36} /> },
  { value: "/khutak", label: "خطاك", icon: <Icon name="steps" /> },
  { value: "/settings", label: "ملفي", icon: <Icon name="user" /> },
];
const RTL_TABS = [...TABS].reverse().map((t) => ({ ...t, href: t.value }));
/** Where the bar shows: the top-level screens. Detail pages, Suhail and the welcome are full-screen. */
export const TAB_PATHS = ["/", "/map", "/khutak", "/settings"];

export function AppChrome() {
  const path = usePathname();
  useEffect(() => { void probeLocation(); }, []);
  // one start point for every screen: a neighbourhood belongs to its city, so a new city drops it
  const city = useStore().city;
  const lastCity = useRef(city);
  useEffect(() => { if (lastCity.current && lastCity.current !== city) resetStartForCity(); lastCity.current = city; }, [city]);
  const show = TAB_PATHS.includes(path);
  return (
    <>
      <Toaster />
      {show && (
        <nav className="tabbar" aria-label="التنقل">
          {/* glisse moves its selection by index from the left: it runs left-to-right here with the tabs
              reversed, so home stays on the right and the selection sits on the current tab. */}
          <TabBar dir="ltr" items={RTL_TABS} value={path} link={Link} />
        </nav>
      )}
    </>
  );
}

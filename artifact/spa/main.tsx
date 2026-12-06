/* The Next.js app (branch claude/fix-shell-nav-0412fe) as one page: the same screens, components, styles and data,
   with the App Router replaced by a hash router. Each route renders what its src/app/<route>/page.tsx renders. */
import "./suhail-bridge";
import "glisse/styles.css";
import "@/app/globals.css";
import "./artifact.css";
import { Component, Suspense, useLayoutEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { MotionRoot } from "@/lib/motion/MotionRoot";
import { AppChrome } from "@/components/screens/AppChrome";
import { Home } from "@/components/screens/home/Home";
import { Welcome } from "@/components/screens/Welcome";
import { CategoryList } from "@/components/screens/list/CategoryList";
import { PlacePage } from "@/components/screens/place/PlacePage";
import type { Category } from "@/lib/data/types";
import { CATEGORIES } from "@/lib/data/raw-schema";
import { dataset, getPlace } from "@/lib/data/places";
import { toPlaceVM } from "@/lib/view/place-vm";
import MapPage from "@/app/map/page";
import SuhailPage from "@/app/suhail/page";
import KhutakPage from "@/app/khutak/page";
import JourneyPage from "@/app/journey/page";
import SettingsPage from "@/app/settings/page";
import PrivacyPage from "@/app/privacy/page";
import SourcesPage from "@/app/sources/page";
import { useHref, useRouter } from "./shims/navigation";

const ALL = dataset().places.map(toPlaceVM);
/* the agent's knowledge = the app's own reviewed data (the page around the phone owns claude.use("sample")) */
const KNOW = ALL.map((p) => ({ id: p.id, city: p.city, cat: p.cat, name: p.name, hood: p.hood, about: p.about || p.desc, fits: p.fit, items: p.items,
  likes: p.pos, dislikes: p.neg, price: p.spend ? (p.spend.low === 0 && !p.spend.high ? "مجاني" : `${p.spend.exact ? "" : "≈ "}${p.spend.low}${p.spend.high ? "–" + p.spend.high : ""} ر.س للشخص`) : null,
  hours: p.hours, nav: p.nav, gpid: p.gpid }));
try { parent.postMessage({ suhail: 1, t: "knowledge", places: KNOW }, "*"); } catch { /* standalone */ }
window.addEventListener("message", (e) => { if (e.source === parent && e.data?.suhail === 1 && e.data.t === "need-knowledge") parent.postMessage({ suhail: 1, t: "knowledge", places: KNOW }, "*"); });
const TITLES: Record<string, string> = { "/welcome": "أهلاً — سهيل", "/map": "الخريطة — سهيل", "/khutak": "خطاك — سهيل", "/settings": "ملفي — سهيل", "/privacy": "خصوصيتك — سهيل", "/sources": "مصادر المعلومات — سهيل", "/journey": "كمّل مشوارك — سهيل" };

function screen(path: string): ReactNode {
  const [, a, b] = path.split("/");
  if (!a) return <main><Suspense><Home places={ALL} /></Suspense></main>;
  if (a === "welcome") return <main><Welcome /></main>;
  if (a === "list" && b && (CATEGORIES as readonly string[]).includes(b)) {
    const cat = b as Category;
    return <main><Suspense><CategoryList cat={cat} places={ALL.filter((p) => p.cat === cat)} /></Suspense></main>;
  }
  if (a === "place" && b) {
    const p = getPlace(decodeURIComponent(b));
    if (p) {
      const pool = dataset().places.filter((x) => x.city === p.city && x.category === p.category).map(toPlaceVM);
      return <main><PlacePage d={toPlaceVM(p)} pool={pool} /></main>;
    }
  }
  if (a === "map") return MapPage();
  if (a === "suhail") return SuhailPage();
  if (a === "khutak") return KhutakPage();
  if (a === "journey") return JourneyPage();
  if (a === "settings") return SettingsPage();
  if (a === "privacy") return PrivacyPage();
  if (a === "sources") return SourcesPage();
  return null;
}

class Guard extends Component<{ children: ReactNode; k: string }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  componentDidUpdate(p: { k: string }) { if (p.k !== this.props.k && this.state.err) this.setState({ err: false }); }
  render() { return this.state.err ? <main style={{ padding: "var(--gut)" }}>صار خطأ في هذي الشاشة. ارجع وجرّب مرة ثانية.</main> : this.props.children; }
}

function App() {
  const href = useHref();
  const router = useRouter();
  const path = href.split("?")[0] || "/";
  // the layout's FIRST_RUN script: no city on this phone yet → the welcome, before the home paints
  let first = false;
  try { const s = JSON.parse(localStorage.getItem("suhail:v1") || "{}"); first = path === "/" && !(s && s.city); } catch { /* storage off */ }
  useLayoutEffect(() => { if (first) router.replace("/welcome"); }, [first, router]);
  useLayoutEffect(() => { document.title = TITLES[path] ?? "سهيل"; }, [path]);
  const node = screen(path);
  return (
    <MotionRoot>
      <Guard k={path}>{first ? null : <div key={path} style={{ display: "contents" }}>{node ?? <main style={{ padding: "var(--gut)" }}>ما لقيت هذي الصفحة.</main>}</div>}</Guard>
      <AppChrome />
    </MotionRoot>
  );
}

createRoot(document.getElementById("app")!).render(<App />);

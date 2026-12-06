/* next/navigation for the Artifact: the app lives in app.html, routes ride the hash (#/place/x?y=1).
   push = pushState (no popstate, like Next), back = history.back (popstate), so lib/client/nav.ts keeps working. */
import { useSyncExternalStore } from "react";

const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
if (typeof window !== "undefined") {
  window.addEventListener("popstate", emit);
  window.addEventListener("hashchange", emit);
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const currentHref = (): string => {
  const h = decodeURI(location.hash.slice(1));
  return h.startsWith("/") ? h : "/";
};
export const useHref = () => useSyncExternalStore(sub, currentHref, () => "/");

const enc = (h: string) => "#" + encodeURI(h);
const router = {
  push(h: string) { history.pushState(null, "", enc(h)); window.scrollTo(0, 0); emit(); },
  replace(h: string) { history.replaceState(null, "", enc(h)); window.scrollTo(0, 0); emit(); },
  back() { history.back(); },
  forward() { history.forward(); },
  refresh() { emit(); },
  prefetch() {},
};
export const useRouter = () => router;
export const usePathname = () => useHref().split("?")[0] || "/";
export function useSearchParams() {
  const h = useHref();
  return new URLSearchParams(h.split("?")[1] ?? "");
}
export function notFound(): never { throw new Error("NEXT_NOT_FOUND"); }
export function redirect(h: string): never { router.replace(h); throw new Error("NEXT_REDIRECT"); }

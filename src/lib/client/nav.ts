/**
 * In-app back. A page opened directly (shared link, reload) has nothing of ours behind it, so «رجوع» goes to a
 * fallback inside the app instead of leaving it. Steps live in memory only and reset on a full load.
 */
type Router = { push: (href: string) => void; back: () => void; replace: (href: string) => void };

let steps = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { steps = Math.max(0, steps - 1); });

export function pushInApp(router: Router, href: string): void {
  steps++;
  router.push(href);
}

export function goBack(router: Router, fallback: string): void {
  if (steps > 0) router.back();
  else router.replace(fallback);
}

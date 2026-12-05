/**
 * Gemini quota guard: every test run uses a mocked Gemini. The real key is removed unless the live evals
 * were started on purpose with `npm run eval:agent` (which sets SUHAIL_LIVE_EVALS=1).
 */
if (process.env.SUHAIL_LIVE_EVALS !== "1") delete process.env.GEMINI_API_KEY;

/* jsdom component tests: the browser APIs glisse touches that jsdom does not ship. Test-only. */
if (typeof window !== "undefined") {
  const g = globalThis as Record<string, unknown>;
  g.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) { this.removeAttribute("open"); };
  }
}

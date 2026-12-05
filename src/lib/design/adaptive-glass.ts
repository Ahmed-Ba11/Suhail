/**
 * Adaptive glass over photos (ported from the v25 prototype): sample the photo behind a glass control,
 * pick a white or ink glyph, and tint the glass until the glyph reaches 5:1 (text) or 3.6:1 (icons).
 */
export type RGB = readonly number[];

export function luminance([r = 0, g = 0, b = 0]: RGB): number {
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(a: RGB, b: RGB): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const INK = [31, 29, 26], WHITE = [255, 255, 255], GA = 0.5;

export function material(avg: RGB, text: boolean): { tint: string; glyph: string; light: boolean } {
  const need = text ? 5 : 3.6;
  const light = contrast(WHITE, avg) > contrast(INK, avg);
  const g = light ? WHITE : INK;
  let k = light ? 0.3 : 0.32;
  let tint: number[] = [...avg];
  for (let i = 0; i < 8; i++) {
    tint = light ? avg.map((v) => v * (1 - k)) : avg.map((v) => v + (255 - v) * k);
    for (let j = 0; light && luminance(tint) < 0.025 && j < 12; j++) tint = tint.map((v) => v + (255 - v) * 0.05);
    const comp = avg.map((v, j) => GA * tint[j]! + (1 - GA) * v);
    if (contrast(g, comp) >= need) break;
    k = Math.min(light ? 0.8 : 0.62, k + 0.08);
  }
  return { tint: `rgba(${tint.map(Math.round).join(",")},${GA})`, glyph: light ? "#fff" : "#1F1D1A", light };
}

/**
 * Sample the photo under each [data-ag=photo] glass inside `host` (or tagged data-ag-over=<host's data-ag-host>)
 * and set its tint and glyph. object-fit: cover is mapped from screen px to photo px. Same-origin photos only;
 * a tainted canvas leaves the default smoked glass. Ported from the v25 prototype (sampleHost).
 */
export function sampleHost(host: HTMLElement | null, img: HTMLImageElement | null): void {
  if (!host || !img || !img.naturalWidth) return;
  try {
    const ir = img.getBoundingClientRect();
    if (!ir.width) return;
    const c = document.createElement("canvas");
    c.width = c.height = 12;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return;
    const k = Math.max(ir.width / img.naturalWidth, ir.height / img.naturalHeight);
    const ox = (ir.width - img.naturalWidth * k) / 2, oy = (ir.height - img.naturalHeight * k) / 2;
    const avgAt = (r: { left: number; top: number; width: number; height: number }): number[] => {
      const pad = 12, X = Math.max(0, (r.left - pad - ir.left - ox) / k), Y = Math.max(0, (r.top - pad - ir.top - oy) / k);
      x.clearRect(0, 0, 12, 12);
      x.drawImage(img, X, Y, Math.min(img.naturalWidth - X, (r.width + pad * 2) / k), Math.min(img.naturalHeight - Y, (r.height + pad * 2) / k), 0, 0, 12, 12);
      const d = x.getImageData(0, 0, 12, 12).data;
      const s = [0, 0, 0];
      let n = 0;
      for (let i = 0; i < d.length; i += 4) { s[0]! += d[i]!; s[1]! += d[i + 1]!; s[2]! += d[i + 2]!; n++; }
      return s.map((v) => v / n);
    };
    const key = host.dataset.agHost;
    const list = [
      ...host.querySelectorAll<HTMLElement>("[data-ag=photo]"),
      ...(key ? document.querySelectorAll<HTMLElement>(`[data-ag-over="${key}"][data-ag=photo]`) : []),
    ];
    for (const g of list) {
      const r = g.getBoundingClientRect();
      if (!r.width || !(r.bottom > ir.top && r.top < ir.bottom)) continue;
      const m = material(avgAt(r), !!g.querySelector("a,button,span")?.textContent?.trim());
      g.style.setProperty("--ag-tint", m.tint);
      g.style.setProperty("--ag-glyph", m.glyph);
      g.dataset.glyph = m.light ? "light" : "ink";
    }
  } catch {
    /* tainted or unreadable: keep the default smoked photo glass */
  }
}

/** onLoad handler for a photo that carries glass: tones its host ([data-ag-host]). */
export function tone(e: { currentTarget: HTMLImageElement }): void {
  const img = e.currentTarget;
  sampleHost(img.closest<HTMLElement>("[data-ag-host]"), img);
}

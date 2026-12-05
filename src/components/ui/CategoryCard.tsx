"use client";
/**
 * Category card (home + خطاك), prototype v24: photo, fade, the small word at the top, and the big word in serif
 * stretched with kashida from edge to edge. The tatweel count is measured on the real rendered text (font, swash,
 * card width); it is redone when the font loads or the card resizes. A word too wide even without kashida shrinks.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { fitKashida, stretch } from "@/lib/view/kashida";

type Props = { word: string; small: string; label: string; img: string; onOpen: () => void };

export function CategoryCard({ word, small, label, img, onOpen }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState<{ n: number; fs?: number }>({ n: 0 });

  useLayoutEffect(() => {
    const b = box.current, p = probe.current;
    if (!b || !p) return;
    let raf = 0;
    const run = () => {
      const room = b.clientWidth;
      if (!room) return;
      p.style.fontSize = "";
      const measure = (s: string) => { p.textContent = s; return p.getBoundingClientRect().width; };
      let fs: number | undefined;
      let size = parseFloat(getComputedStyle(p).fontSize);
      while (measure(stretch(word, 0)) > room && size > 18) { size -= 1; fs = size; p.style.fontSize = size + "px"; }
      const n = fitKashida(word, room, measure);
      p.textContent = "";
      setFit((f) => (f.n === n && f.fs === fs ? f : { n, fs }));
    };
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
    run();
    const ro = new ResizeObserver(later);
    ro.observe(b);
    document.fonts?.ready.then(later);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [word]);

  return (
    <button type="button" className="wc press-card" onClick={onOpen} aria-label={label}>
      <img src={img} alt="" width={172} height={176} loading="lazy" decoding="async" />
      <span className="n" aria-hidden="true">{small}</span>
      <span className="w" ref={box} aria-hidden="true">
        <span className="wt" style={fit.fs ? { fontSize: fit.fs } : undefined}>{stretch(word, fit.n)}</span>
        <span className="wt wp" ref={probe} />
      </span>
    </button>
  );
}

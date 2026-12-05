"use client";
/** Category card (home + خطاك): photo, bottom fade, the word in serif with kashida. One width from the screen width. */
export function CategoryCard({ word, label, img, onOpen }: { word: string; label: string; img: string; onOpen: () => void }) {
  return (
    <button type="button" className="wc press-card" onClick={onOpen} aria-label={label}>
      <img src={img} alt="" width={172} height={176} loading="lazy" decoding="async" />
      <span className="w" aria-hidden="true">{word}</span>
    </button>
  );
}

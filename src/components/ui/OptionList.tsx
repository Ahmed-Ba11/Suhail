"use client";
/**
 * A choice of one from a list of rows (city sheet, sort sheet). APG radio group: one tab stop, arrows move and
 * choose. A click (or Enter/Space, which click the row) also commits, so a sheet closes only on a real pick and a
 * keyboard user can browse first. Selected = Suhail star in the check, not colour alone.
 */
import { useRef, type KeyboardEvent } from "react";

export type Option = { value: string; label: string; img?: string };

export function OptionList({ label, options, value, onChange, onCommit, tall }: {
  label: string; options: Option[]; value: string | null; onChange: (v: string) => void; onCommit?: (v: string) => void; tall?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = Math.max(0, options.findIndex((o) => o.value === value));
  const move = (e: KeyboardEvent, i: number) => {
    const rtlNext = e.key === "ArrowDown" || e.key === "ArrowLeft"; // RTL: left is forward
    const prev = e.key === "ArrowUp" || e.key === "ArrowRight";
    if (!rtlNext && !prev) return;
    e.preventDefault();
    const n = (i + (rtlNext ? 1 : -1) + options.length) % options.length;
    onChange(options[n]!.value);
    refs.current[n]?.focus();
  };
  return (
    <div className={"olist" + (tall ? " tall" : "")} role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button key={o.value} ref={(el) => { refs.current[i] = el; }} type="button" role="radio"
          className="orow" aria-checked={o.value === value} tabIndex={i === cur ? 0 : -1}
          onClick={() => { onChange(o.value); onCommit?.(o.value); }} onKeyDown={(e) => move(e, i)}>
          {o.img && <img className="oth" src={o.img} alt="" width={44} height={44} decoding="async" />}
          <span className="olabel">{o.label}</span>
          <span className="check" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

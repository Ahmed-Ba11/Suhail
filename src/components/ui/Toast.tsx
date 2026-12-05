"use client";
/** One short confirmation at a time, on glass at the top. The status region is always mounted so screen readers announce each message. */
import { useEffect, useState, useSyncExternalStore } from "react";
import { AG } from "./AG";

let msg = "";
let seq = 0;
const subs = new Set<() => void>();
export function toast(text: string): void { msg = text; seq++; subs.forEach((f) => f()); }
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function Toaster() {
  const id = useSyncExternalStore(sub, () => seq, () => 0);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!id) return;
    setText(msg);
    const t = setTimeout(() => setText(""), 2600);
    return () => clearTimeout(t);
  }, [id]);
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {text ? <AG still className="toast" key={id}><span>{text}</span></AG> : null}
    </div>
  );
}

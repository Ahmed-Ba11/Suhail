"use client";
import type { MouseEvent, ReactNode } from "react";
import { mapsUrl, ratingLabel } from "@/lib/view/facts";
import { AG, type AGKind } from "./AG";
import { Icon, type IconName } from "./icons";

/** 44px round glass button with one icon. Always named. */
export function IconButton({ label, icon, onClick, kind = "surface", className = "" }: {
  label: string; icon: IconName; onClick: () => void; kind?: AGKind; className?: string;
}) {
  return (
    <AG kind={kind} className={"ib " + className}>
      <button type="button" aria-label={label} onClick={onClick}><Icon name={icon} /></button>
    </AG>
  );
}

/** Option token (filter, follow-ups, ask chips). Selected = navy rim + ✓ + weight, never colour alone. */
export function Chip({ on, onClick, children, tick, onPointerDown }: {
  on?: boolean; onClick: () => void; children: ReactNode; tick?: boolean; onPointerDown?: (e: React.PointerEvent) => void;
}) {
  return (
    <AG className="chipg" data-on={on || undefined}>
      <button type="button" className="chip" aria-pressed={on ?? undefined} onClick={onClick} onPointerDown={onPointerDown}>
        {tick && <Icon name="tick" />}{children}
      </button>
    </AG>
  );
}

/** Small info capsule (type, label over a photo). Not interactive. */
export function Pill({ children, kind = "surface", className = "" }: { children: ReactNode; kind?: AGKind; className?: string }) {
  return <AG kind={kind} still className={"pillg " + className}><span>{children}</span></AG>;
}

/** Open/closed with a shape cue (filled dot / ring) and text. */
export function StatusBadge({ state, children }: { state: "open" | "closed" | "unknown"; children: ReactNode }) {
  return <span className={"st " + state}>{children}</span>;
}

export function SaveButton({ id, name, saved, onToggle }: { id: string; name: string; saved: boolean; onToggle: (id: string) => void }) {
  return (
    <AG kind="photo" className="save">
      <button type="button" aria-pressed={saved} aria-label={"احفظ " + name}
        onClick={(e: MouseEvent) => { e.stopPropagation(); onToggle(id); }}>
        <Icon name="bookmark" />
      </button>
    </AG>
  );
}

/** Google Maps from the stored place_id only (Google terms). Hidden without one. */
export function MapsButton({ name, gpid }: { name: string; gpid: string | null }) {
  const u = mapsUrl({ name, gpid });
  if (!u) return null;
  return (
    <AG kind="photo" className="gmapg">
      <a href={u} target="_blank" rel="noopener" aria-label={"افتح " + name + " في خرائط قوقل"} onClick={(e) => e.stopPropagation()}>
        <Icon name="map" />
      </a>
    </AG>
  );
}

/** Live Google rating, only when one exists. */
export function Rating({ value }: { value: number | null | undefined }) {
  const t = ratingLabel(value);
  if (!t) return null;
  return (
    <AG kind="photo" still className="rate">
      <span><span className="sr-only">{"التقييم " + t + " من ٥"}</span><span aria-hidden="true">★ {t}</span></span>
    </AG>
  );
}

export function SectionHeader({ title, note, as: H = "h2", action }: { title: ReactNode; note?: ReactNode; as?: "h2" | "h3" | "h4"; action?: ReactNode }) {
  return (
    <div className="sh">
      <H className="sh-t">{title}{note && <small>{note}</small>}</H>
      {action}
    </div>
  );
}

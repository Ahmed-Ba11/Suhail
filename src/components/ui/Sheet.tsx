"use client";
/** Bottom sheet = glisse Sheet (native modal <dialog>, drag to dismiss, its own reduced-motion handling) on the AG sheet material. */
import { Sheet as GSheet } from "glisse";
import type { ReactNode } from "react";

/** A dialog must be named: a visible title, or an aria-label when the design has none. */
type Name = { title: string; label?: never } | { title?: undefined; label: string };

export function Sheet({ open, onOpenChange, title, label, children, closeButton, className }: {
  open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode; closeButton?: boolean; className?: string;
} & Name) {
  return (
    <GSheet open={open} onOpenChange={onOpenChange} title={title} aria-label={title ? undefined : label}
      closeButton={closeButton} className={className}>
      {children}
    </GSheet>
  );
}

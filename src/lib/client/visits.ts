"use client";
/**
 * خطاك: places the user chose to record (privacy promise: only what you record, on your phone, deletable).
 * A visit is a place id and a time, never a position. The same place within one outing (six hours) counts once.
 */
import { getState, update } from "./store";

const OUTING = 6 * 3600e3;
const MAX = 500;

export function recordVisit(id: string, now = Date.now()): void {
  update((s) => (s.khutak.some((v) => v.id === id && now - v.at < OUTING) ? s : { ...s, khutak: [...s.khutak, { id, at: now }].slice(-MAX) }));
}

/** what the user paid there (whole riyals per person); anything outside 0–100000 is not kept */
export function setPaid(id: string, at: number, amount: number): void {
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000) return;
  update((s) => ({ ...s, khutak: s.khutak.map((v) => (v.id === id && v.at === at ? { ...v, paid: Math.round(amount) } : v)) }));
}

export function removeVisit(id: string, at: number): void {
  update((s) => ({ ...s, khutak: s.khutak.filter((v) => !(v.id === id && v.at === at)) }));
}

export const hasVisit =(id: string, now = Date.now()) => getState().khutak.some((v) => v.id === id && now - v.at < OUTING);

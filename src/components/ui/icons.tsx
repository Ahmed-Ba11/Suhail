/* One icon set (prototype v25): 24px grid, round caps, currentColor. Sized by CSS, never per use. */
import type { ReactNode } from "react";

const S = ({ sw = 2, children, className }: { sw?: number; children: ReactNode; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {children}
  </svg>
);

export const icons = {
  pin: () => <S><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></S>,
  chev: () => <S sw={2.4} className="chev"><path d="m6 9 6 6 6-6" /></S>,
  arrow: () => <S sw={2.2}><path d="M19 12H5m6-6-6 6 6 6" /></S>,
  up: () => <S sw={2.2}><path d="M12 19V5m-6 6 6-6 6 6" /></S>,
  sliders: () => <S><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></S>,
  clock: () => <S><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></S>,
  search: () => <S><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></S>,
  spark: () => <S sw={1.8}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></S>,
  car: () => <S><path d="M5 16h14M6.5 16l1.4-5.2A2 2 0 0 1 9.8 9.3h4.4a2 2 0 0 1 1.9 1.5L17.5 16M6 16v2.5M18 16v2.5" /></S>,
  wallet: () => <S><rect x="3.5" y="6.5" width="17" height="12" rx="2.5" /><path d="M16 12.5h2" /></S>,
  back: () => <S sw={2.2}><path d="m9 6 6 6-6 6" /></S>,
  close: () => <S sw={2.2}><path d="M6 6l12 12M18 6 6 18" /></S>,
  bookmark: () => <S sw={1.9}><path d="M7 4h10v16l-5-3.6L7 20z" /></S>,
  phone: () => <S sw={1.8}><path d="M5 4h3.5l1.5 4-2.2 1.4a11 11 0 0 0 6.8 6.8L16 14l4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" /></S>,
  menu: () => <S sw={1.8}><path d="M7 3.5h8l3.5 3.5v13.5H7z" /><path d="M10 11h6M10 14.5h6M10 18h3" /></S>,
  globe: () => <S sw={1.7}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" /></S>,
  ticket: () => <S sw={1.7}><path d="M4 7.5h16v3a2 2 0 0 0 0 3v3H4v-3a2 2 0 0 0 0-3z" /><path d="M14 7.5v9" strokeDasharray="2 2" /></S>,
  tick: () => <S sw={2.4}><path d="M5 12.5l4.2 4.2L19 7" /></S>,
  map: () => <S sw={1.8}><path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z" /><path d="M9 4.5v13M15 6.5v13" /></S>,
  home: () => <S sw={1.9}><path d="M4 10.5 12 4l8 6.5V20h-5v-5.5H9V20H4z" /></S>,
  /** خطاك: a place pin with a tick inside (decision 02: the feet icon was withdrawn) */
  steps: () => <S sw={1.9}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><path d="m9.4 10 1.9 1.9 3.4-3.6" /></S>,
  user: () => <S sw={1.9}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3" /></S>,
  swap: () => <S sw={2}><path d="M7 7h11l-3-3M17 17H6l3 3" /></S>,
  trash: () => <S sw={1.8}><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></S>,
  nav: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.5 3.5 3.8 10.4c-.8.3-.7 1.4.1 1.6l6.6 1.5 1.5 6.6c.2.8 1.3.9 1.6.1z" />
    </svg>
  ),
} as const;

export type IconName = keyof typeof icons;
export function Icon({ name }: { name: IconName }) {
  const C = icons[name];
  return <C />;
}

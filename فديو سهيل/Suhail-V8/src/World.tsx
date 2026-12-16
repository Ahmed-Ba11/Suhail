import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {GOLD, IVORY, LIN, NAVY, OUT, rnd, tw, useT} from './lib';
import {at} from './pose';

const f = staticFile;
export const STAR = {x: 960, y: 330};

export const Plate: React.FC<{src: string; o: number; s: number; y?: number}> = ({src, o, s, y = 0}) =>
  o <= 0 ? null : (
    <Img src={f(src)} style={{position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', opacity: o, transform: `translateY(${y}px) scale(${s})`}} />
  );

export const Stars: React.FC = () => {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const open = t < 14;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const x = c.getContext('2d')!;
    x.clearRect(0, 0, 3840, 2160);
    const late = tw(t, 45.6, 47);
    const crowd = open ? tw(t, 4.5, 6.6) * (1 - tw(t, 8.8, 9.6) * 0.94) : late * 0.35;
    const base = open ? 1 - tw(t, 8.8, 9.6) * 0.6 : late;
    const pull = open ? 1 + (1 - tw(t, 4.5, 8.4)) * 0.35 : 1;
    for (let i = 0; i < 900; i++) {
      const a = Math.max(i < 220 ? 0.35 * base : 0, crowd * (0.35 + 0.65 * rnd(i + 9))) * (0.8 + 0.2 * Math.sin(t * 1.6 + i));
      const px = 1920 + (rnd(i) - 0.5) * 4000 * pull, py = 700 + (rnd(i + 500) - 0.5) * 1750 * pull;
      if (a < 0.01 || py > 1640) continue;
      const r = 1.2 + 3.4 * Math.pow(rnd(i + 77), 5);
      x.globalAlpha = a * (py > 1350 ? (1640 - py) / 290 : 1);
      if (r > 2.2) {
        const g = x.createRadialGradient(px, py, 0, px, py, r * 7);
        g.addColorStop(0, 'rgba(255,226,170,.5)');
        g.addColorStop(1, 'rgba(255,226,170,0)');
        x.fillStyle = g;
        x.fillRect(px - r * 7, py - r * 7, r * 14, r * 14);
      }
      x.fillStyle = '#FFF6E2';
      x.beginPath();
      x.arc(px, py, r, 0, 7);
      x.fill();
    }
  });
  return <canvas ref={ref} width={3840} height={2160} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />;
};

/* Opening: the advice turns into a crowded sky */
const SAY = ['الدرعية لا تفوتك', 'لا تروح، زحمة', 'جرّب الكافيه الجديد', 'رح العصر', 'لا، بالليل أحلى', 'لازم تحجز قبل', 'يقولون غالي', 'والله عادي', 'أحسن مكان بالرياض', 'شفته في تيك توك', 'روح مطل البجيري', 'لا تروح الويكند', 'اسأل أخوي', 'جرّبه وخبّرني', 'فيه مكان أحسن', 'نسيت اسمه'];
const Bubble: React.FC<{text: string; me?: boolean; fs?: number}> = ({text, me, fs = 46}) => (
  <div dir="rtl" style={{fontFamily: 'SuhailSans', fontWeight: 500, fontSize: fs, lineHeight: 1.35, whiteSpace: 'nowrap', padding: '0.42em 0.85em 0.5em', borderRadius: me ? '0.85em 0.85em 0.2em 0.85em' : '0.85em 0.85em 0.85em 0.2em', background: me ? GOLD : IVORY, color: NAVY, boxShadow: '0 18px 50px rgba(0,0,0,.35)'}}>
    {text}
  </div>
);
const BIG: [number, number, number][] = [[1.75, 1330, 330], [2.45, 610, 450], [3.1, 1270, 590]];
export const Opening: React.FC = () => {
  const t = useT();
  if (t > 9) return null;
  const q = 'وصلت الرياض، وين أروح؟';
  const shown = q.slice(0, Math.round(tw(t, 0, 1.15, 5, q.length, LIN)));
  const toStar = (at: number, i: number) => tw(t, at + rnd(i) * 0.45, at + 0.95 + rnd(i) * 0.45);
  const qk = tw(t, 1.35, 1.95), qs = toStar(4.5, 3);
  return (
    <AbsoluteFill>
      {Array.from({length: 46}, (_, i) => {
        const at = 3.55 + i * 0.026, z = 0.42 + rnd(i + 40) * 0.5;
        const x = 100 + rnd(i + 3) * 1720, y = 70 + rnd(i + 8) * 690;
        const inn = tw(t, at, at + 0.4, 0, 1, OUT), s = toStar(4.75, i);
        if (inn <= 0 || s >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${z * (0.6 + 0.4 * inn) * (1 - s * 0.97)})`, opacity: inn * (0.45 + z * 0.55) * (1 - Math.pow(s, 6))}}>
            <Bubble text={SAY[i % SAY.length]} />
          </div>
        );
      })}
      {BIG.map(([at, x, y], i) => {
        const inn = tw(t, at, at + 0.5, 0, 1, OUT), s = toStar(4.6, i + 60);
        if (inn <= 0 || s >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y + 30 * (1 - inn), transform: `translate(-50%,-50%) scale(${(0.85 + 0.15 * inn) * (1 - s * 0.97)})`, opacity: inn * (1 - Math.pow(s, 6))}}>
            <Bubble text={SAY[i]} fs={58} />
          </div>
        );
      })}
      {qs < 1 && (
        <div style={{position: 'absolute', left: 960, top: 470 - qk * 300, transform: `translate(-50%,-50%) scale(${(1.35 - qk * 0.35) * (1 - qs * 0.97)})`, opacity: 1 - Math.pow(qs, 6)}}>
          <Bubble text={shown} me fs={62} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* The guiding star and the logo */
export const Glow: React.FC<{x: number; y: number; s: number; o?: number}> = ({x, y, s, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `translate(-50%,-50%) scale(${s})`, width: 400, height: 400, background: 'radial-gradient(ellipse 50% 0.55% at center, rgba(255,236,196,.9), transparent), radial-gradient(ellipse 0.55% 50% at center, rgba(255,236,196,.9), transparent), radial-gradient(circle, #fff 0%, rgba(255,240,205,.95) 2.5%, rgba(255,214,140,.42) 7%, rgba(242,181,68,.14) 20%, rgba(242,181,68,0) 50%)'}} />
);
export const LOGO_W = 860, LOGO_H = (LOGO_W * 780) / 2123;
export const LOGO_STAR = {x: 960 - LOGO_W / 2 + LOGO_W * 0.8163, dy: LOGO_H * 0.43};
export const Logo: React.FC<{t0: number; t1?: number; y: number}> = ({t0, t1, y}) => {
  const t = useT();
  if (t < t0) return null;
  const a = tw(t, t0, t0 + 0.7), out = t1 ? tw(t, t1, t1 + 0.35) : 0;
  const m = `linear-gradient(270deg,#000 ${a * 130 - 30}%,transparent ${a * 130}%)`;
  return <Img src={f('plates/logo.png')} style={{position: 'absolute', left: 960 - LOGO_W / 2, top: y, width: LOGO_W, opacity: 1 - out, WebkitMaskImage: m, maskImage: m}} />;
};
export const GuideStar: React.FC = () => {
  const t = useT();
  const pulse = 1 + 0.04 * Math.sin(t * 4);
  if (t < 12.9) {
    const m = tw(t, 11.35, 12.0), e = at(t, 301, 417);
    return <Glow x={STAR.x + (e.x - STAR.x) * m} y={STAR.y + (e.y - STAR.y) * m} s={(0.35 + 1.15 * tw(t, 8.7, 9.7) + m * 0.5) * pulse} o={tw(t, 8.5, 9.4) * (1 - tw(t, 11.95, 12.35))} />;
  }
  if (t > 53.6) {
    const m = tw(t, 56.45, 57.05);
    return <Glow x={STAR.x + (LOGO_STAR.x - STAR.x) * m} y={250 + LOGO_STAR.dy * m} s={(1.15 + m * 0.6) * pulse} o={tw(t, 53.7, 54.6) * (1 - tw(t, 57.0, 57.4))} />;
  }
  return null;
};

import React from 'react';
import {Img, staticFile} from 'remotion';
import {Glass} from 'glisse';
import {LIFTS, Lift, SCREENS, TAPS} from './timeline';
import {B, P, PH, PW, U, at, pose} from './pose';
import {GOLD, IVORY, LIN, NAVY, OUT, tw, useT} from './lib';
import {Glow} from './World';

const f = staticFile;
const DARKTOP = new Set(['home', 'detail', 'choosecity', 'brand']);

const Screen: React.FC<{name: string; since: number}> = ({name, since}) => {
  const t = useT();
  const full: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: PW, height: PH};
  if (name === 'brand') {
    const a = tw(t, 11.65, 12.25), m = `linear-gradient(270deg,#000 ${a * 130 - 30}%,transparent ${a * 130}%)`;
    return (
      <div style={{...full, background: 'radial-gradient(circle at 60% 46%, #2E3268 0%, #1D1F42 45%, #14163A 100%)'}}>
        <Img src={f('plates/logo.png')} style={{position: 'absolute', left: 32, top: PH / 2 - 63, width: 340, WebkitMaskImage: m, maskImage: m}} />
      </div>
    );
  }
  if (name === 'typing') {
    const i = Math.round(tw(t, since + 0.3, since + 1.05, 0, 20, LIN));
    return <Img src={f(`screens/t${String(i).padStart(2, '0')}.webp`)} style={full} />;
  }
  if (name === 'sky') {
    const i = Math.round(tw(t, since + 0.2, since + 3.1, 0, 104, LIN));
    return <Img src={f(`sky/${String(i).padStart(3, '0')}.webp`)} style={full} />;
  }
  if (name === 'visit') {
    const a = tw(t, since + 0.05, since + 0.6, 0, 1, OUT), sw = tw(t, 39.8, 40.25);
    const sheet = (img: string, h: number, y: number) => (
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * U, transform: `translateY(${y * h * U}px)`, borderRadius: '30px 30px 0 0', overflow: 'hidden'}}>
        <Img src={f(`cards/${img}.png`)} style={{width: PW}} />
      </div>
    );
    return (
      <>
        <Img src={f('screens/begin.webp')} style={full} />
        <div style={{...full, background: 'rgba(20,18,30,.42)', opacity: a}} />
        {sheet('confirm', 275, 1 - a + sw)}
        {sheet('amount', 321, 1 - sw)}
      </>
    );
  }
  return <Img src={f(`screens/${name}.webp`)} style={full} />;
};

export const Phone: React.FC = () => {
  const t = useT();
  if (t < 11.1 || t > 54.1) return null;
  const p = pose(t);
  let i = 0;
  while (i + 1 < SCREENS.length && SCREENS[i + 1][0] <= t) i++;
  const [since, name] = SCREENS[i], prev = i ? SCREENS[i - 1] : null;
  const k = i ? tw(t, since, since + 0.55) : 1;
  const visit = name === 'visit';
  const dark = DARKTOP.has(k > 0.5 || !prev ? name : prev[1]);
  return (
    <div style={{position: 'absolute', left: p.cx, top: p.cy, width: 0, height: 0, transform: `scale(${p.s})`}}>
      <div style={{position: 'absolute', left: -PW / 2, top: -PH / 2 + 60, width: PW, height: PH - 40, borderRadius: 90, background: 'rgba(8,8,28,.55)', filter: 'blur(55px)', transform: `translate(${-p.ry * 1.6}px, 34px)`}} />
      <div style={{position: 'absolute', width: 0, height: 0, transformStyle: 'preserve-3d', transform: `perspective(${P}px) rotateZ(${p.rz}deg) rotateY(${p.ry}deg) rotateX(${p.rx}deg)`}}>
      {Array.from({length: 17}, (_, n) => (
        <div key={n} style={{position: 'absolute', left: -PW / 2 - B, top: -PH / 2 - B, width: PW + 2 * B, height: PH + 2 * B, borderRadius: 70, transform: `translateZ(${n * 1.9 - 32.3}px)`, background: n === 16 ? 'linear-gradient(115deg,#c9cbd8 0%,#5d6078 9%,#34374c 30%,#6d7088 52%,#2a2c3e 72%,#b9bbca 100%)' : n < 2 || n > 14 ? '#7f829a' : 'linear-gradient(180deg,#8b8ea6 0%,#4a4d66 12%,#3a3d55 45%,#6b6e88 60%,#34374d 88%,#8b8ea6 100%)'}} />
      ))}
      {[[-1, 150, 34], [-1, 215, 62], [-1, 290, 62], [1, 235, 100]].map(([side, y, h]) => (
        <div key={y} style={{position: 'absolute', left: side < 0 ? -PW / 2 - B - 3 : PW / 2 + B - 1, top: -PH / 2 + y, width: 4, height: h, borderRadius: 2, background: '#6b6e88', transform: 'translateZ(-16px)'}} />
      ))}
      <div style={{position: 'absolute', left: -PW / 2 - B + 2.5, top: -PH / 2 - B + 2.5, width: PW + 2 * B - 5, height: PH + 2 * B - 5, borderRadius: 67.5, background: '#05060b'}} />
      <div style={{position: 'absolute', left: -PW / 2, top: -PH / 2, width: PW, height: PH, borderRadius: 58, overflow: 'hidden', background: IVORY}}>
        {prev && k < 1 && !visit && (
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${k * 30}%)`}}>
            <Screen name={prev[1]} since={prev[0]} />
            <div style={{position: 'absolute', inset: 0, background: '#12132a', opacity: k * 0.25}} />
          </div>
        )}
        {visit && k < 1 && (
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${-k * 30}%)`}}>
            <Screen name="route" since={0} />
          </div>
        )}
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(visit ? 1 : -1) * (1 - k) * 100}%)`, boxShadow: k < 1 ? '0 0 60px rgba(10,10,30,.3)' : undefined}}>
          <Screen name={name} since={since} />
        </div>
        <div style={{position: 'absolute', top: 15, left: 34, right: 30, display: 'flex', direction: 'ltr', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'SuhailSans', fontWeight: 700, fontSize: 16.5, color: dark ? '#fff' : '#17193A'}}>
          <span>9:41</span>
          <svg width="62" height="14" viewBox="0 0 62 14" fill="currentColor">
            <rect x="0" y="8" width="3" height="5" rx="1" /><rect x="5" y="6" width="3" height="7" rx="1" /><rect x="10" y="3" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="13" rx="1" />
            <rect x="33.5" y="1.5" width="23" height="11" rx="3.4" fill="none" stroke="currentColor" opacity=".5" /><rect x="35" y="3" width="20" height="8" rx="2" /><rect x="58" y="5" width="2" height="4" rx="1" opacity=".5" />
          </svg>
        </div>
        <div style={{position: 'absolute', top: 11, left: PW / 2 - 58, width: 116, height: 33, borderRadius: 20, background: '#000'}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(112deg, rgba(255,255,255,0) ${18 - p.ry}%, rgba(255,255,255,.10) ${30 - p.ry}%, rgba(255,255,255,.03) ${42 - p.ry}%, rgba(255,255,255,0) ${43 - p.ry}%)`}} />
      </div>
      </div>
    </div>
  );
};

const LiftCard: React.FC<{l: Lift}> = ({l}) => {
  const t = useT();
  if (t < l.t0 || t > l.t1 + 0.5) return null;
  const k = tw(t, l.t0, l.t0 + 0.7) * (1 - tw(t, l.t1, l.t1 + 0.5));
  const a = at(t, l.box[0] + l.box[2] / 2, l.box[1] + l.box[3] / 2), w0 = l.box[2] * a.k;
  const w = w0 + (l.w - w0) * k, h = (w * l.box[3]) / l.box[2];
  // once it has landed the card holds perfectly still: whole pixels, no sway, no slow growth (they read as a shake)
  const rest = k >= 0.999, cx = rest ? l.cx : a.x + (l.cx - a.x) * k, cy = rest ? l.cy : a.y + (l.cy - a.y) * k - Math.sin(k * Math.PI) ** 2 * 40, r = ((l.r ?? 26) * w) / l.box[2];
  const pad = 16 * k, g = tw(t, l.t0 + 0.15, l.t0 + 0.7) * (1 - tw(t, l.t1, l.t1 + 0.3));
  return (
    <>
      {/* the card rests on a slab of clear liquid glass that grows out of the screen with it */}
      {g > 0 && <Glass variant="clear" style={{position: 'absolute', left: cx - w / 2 - pad, top: cy - h / 2 - pad, width: w + 2 * pad, height: h + 2 * pad, borderRadius: r + pad, opacity: g, boxShadow: `0 ${50 * k}px ${110 * k}px -20px rgba(10,8,35,${0.5 * k})`}} />}
      <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: r, overflow: 'hidden', opacity: Math.min(1, k * 30), transform: rest ? undefined : `perspective(${P}px) rotateZ(${a.p.rz * (1 - k)}deg) rotateY(${a.p.ry * (1 - k)}deg) rotateX(${a.p.rx * (1 - k)}deg)`, boxShadow: `0 ${12 * k}px ${30 * k}px -10px rgba(10,8,35,${0.35 * k})`}}>
        <Img src={f(`cards/${l.img}.png`)} style={{width: '100%', height: '100%', display: 'block'}} />
      </div>
    </>
  );
};
export const Lifts: React.FC = () => <>{LIFTS.map((l) => <LiftCard key={l.img} l={l} />)}</>;

// three real results; each one steps forward on its own word
const THREE = [{n: 'a', x: 1548, at: 21.95}, {n: 'b', x: 960, at: 23.05}, {n: 'c', x: 372, at: 23.95}];
export const Three: React.FC = () => {
  const t = useT();
  if (t < 21.5 || t > 25.6) return null;
  return (
    <>
      {THREE.map((c, i) => {
        const k = tw(t, 21.5 + i * 0.1, 22.25 + i * 0.1) * (1 - tw(t, 24.6, 25.2));
        const next = THREE[i + 1]?.at ?? 99, all = tw(t, 24.45, 24.75);
        const foc = Math.max(tw(t, c.at, c.at + 0.35) * (1 - tw(t, next, next + 0.35)), all * 0.4);
        const w = 520 * (0.62 + 0.38 * k) * (1 + 0.085 * foc), h = (w * 291) / 359.5;
        return (
          <div key={c.n} style={{position: 'absolute', zIndex: Math.round(foc * 10), left: 960 + (c.x - 960) * k - w / 2, top: 610 + (1 - k) * 560 - h / 2, width: w, height: h, borderRadius: (28 * w) / 359.5, overflow: 'hidden', opacity: Math.min(1, k * 4), filter: `brightness(${0.88 + 0.12 * Math.max(foc, all)})`, transform: `perspective(${P}px) translateZ(${foc * 60}px) rotateY(${(i - 1) * -9 * (1 - foc * 0.8)}deg)`, boxShadow: `0 40px 90px -20px rgba(18,16,45,${0.25 + 0.2 * foc})`}}>
            <Img src={f(`cards/${c.n}.png`)} style={{width: '100%', height: '100%', display: 'block'}} />
          </div>
        );
      })}
    </>
  );
};

// the typed request, large enough to read on a phone
export const Ask: React.FC = () => {
  const t = useT();
  if (t < 16.3 || t > 18) return null;
  const k = tw(t, 16.35, 16.85) * (1 - tw(t, 17.4, 17.8)), q = 'ابغا قهوة في مكان هادي';
  const a = at(t, 196, 797), w0 = 355 * a.k, w = w0 + (860 - w0) * k, h = w * 0.135;
  return (
    <div dir="rtl" style={{position: 'absolute', left: a.x + (1290 - a.x) * k - w / 2, top: a.y + (560 - a.y) * k - h / 2, width: w, height: h, borderRadius: h, background: '#fff', boxShadow: `0 40px 90px -20px rgba(18,16,45,${0.4 * k})`, opacity: Math.min(1, k * 10), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${h * 0.35}px 0 ${h * 0.12}px`, boxSizing: 'border-box', fontFamily: 'SuhailSans', fontSize: h * 0.4, color: NAVY}}>
      <span>{q.slice(0, Math.round(tw(t, 16.5, 17.25, 0, q.length, LIN)))}</span>
      <span style={{width: h * 0.76, height: h * 0.76, borderRadius: h, background: NAVY, display: 'grid', placeItems: 'center'}}>
        <svg width={h * 0.34} height={h * 0.34} viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 17V3M4 9l6-6 6 6" /></svg>
      </span>
    </div>
  );
};

// Suhail's star does the tapping
export const Tap: React.FC = () => {
  const t = useT();
  return (
    <>
      {TAPS.map(([tt, x, y]) => {
        if (t < tt - 0.75 || t > tt + 0.5) return null;
        const a = at(t, x, y), k = tw(t, tt - 0.75, tt - 0.05), r = tw(t, tt, tt + 0.5, 0, 1, OUT);
        const o = tw(t, tt - 0.75, tt - 0.45) * (1 - tw(t, tt + 0.1, tt + 0.4));
        return (
          <React.Fragment key={tt}>
            {/* a drop of liquid glass swells where the screen is pressed, as iOS 26 controls do */}
            {t > tt && r < 1 && <div data-theme="light"><Glass variant="clear" style={{position: 'absolute', left: a.x - 56, top: a.y - 56, width: 112, height: 112, borderRadius: '50%', transform: `scale(${0.35 + r * 0.65})`, opacity: 1 - r * r}} /></div>}
            <Img src={f('plates/star.png')} style={{position: 'absolute', left: a.x + 190 * (1 - k) - 34, top: a.y - 90 * (1 - k * k) - 34, width: 68, opacity: o, transform: `scale(${1 - 0.16 * tw(t, tt - 0.1, tt) * (1 - tw(t, tt, tt + 0.15))})`, filter: 'drop-shadow(0 6px 14px rgba(216,198,168,.55))'}} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// every visited place becomes a star: the crowd of the opening, now yours
const SKY: [number, number, string][] = [[1640, 480, 'جدة التاريخية'], [1330, 570, 'برو 92'], [1560, 705, 'نيالي'], [1180, 760, 'واجهة جدة البحرية'], [1420, 880, 'بياتو']];
export const MyStars: React.FC = () => {
  const t = useT();
  if (t < 46 || t > 50) return null;
  const s0 = (i: number) => 46.4 + i * 0.42;
  return (
    <div style={{opacity: 1 - tw(t, 49.35, 49.75)}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {SKY.slice(1).map((s, i) => {
          const a = SKY[i], k = tw(t, s0(i) + 0.35, s0(i) + 0.8);
          return <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (s[0] - a[0]) * k} y2={a[1] + (s[1] - a[1]) * k} stroke="#D8C6A8" strokeWidth={2.2} opacity={k ? 0.6 : 0} />;
        })}
      </svg>
      {SKY.map(([x, y, n], i) => {
        const k = tw(t, s0(i), s0(i) + 0.55, 0, 1, OUT);
        return (
          <React.Fragment key={n}>
            <Glow x={x} y={y} s={0.75 * k} o={k} />
            <Img src={f('plates/star.png')} style={{position: 'absolute', left: x - 44, top: y - 44, width: 88, transform: `scale(${k})`}} />
            <div dir="rtl" style={{position: 'absolute', left: x - 200, width: 400, textAlign: 'center', top: y + 46, fontFamily: 'SuhailSans', fontWeight: 500, fontSize: 28, color: IVORY, opacity: k}}><span style={{display: 'inline-block', padding: '3px 20px 7px', borderRadius: 40, background: 'rgba(23,25,58,.78)'}}>{n}</span></div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Pages: React.FC = () => {
  const t = useT();
  if (t < 50.2 || t > 54) return null;
  return (
    <>
      {['doc-2', 'doc-3', 'doc-4'].map((n, i) => {
        const k = tw(t, 50.3 + i * 0.16, 51.1 + i * 0.16), a = at(50.2, 196, 500), x = 1590 - i * 300;
        return <Img key={n} src={f(`plates/${n}.png`)} style={{position: 'absolute', left: a.x + (x - a.x) * k - 140, top: 400 + (1 - k) * 60 + tw(t, 53.05, 53.7) * 900, width: 280, borderRadius: 16, zIndex: 3 - i, opacity: Math.min(1, k * 5), transform: `rotate(${(1 - i) * 2.5 * k}deg) scale(${0.6 + 0.4 * k})`, boxShadow: '0 40px 80px -20px rgba(0,0,0,.55)'}} />;
      })}
    </>
  );
};

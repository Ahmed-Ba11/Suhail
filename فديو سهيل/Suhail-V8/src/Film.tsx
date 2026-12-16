import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {LINES, Line} from './timeline';
import {IVORY, LIN, NAVY, OUT, retry, tw, useT} from './lib';
import {GuideStar, Logo, Opening, Plate, STAR, Stars} from './World';
import {Backdrop} from './Backdrop';
import {Ask, Lifts, MyStars, Pages, Phone, Tap, Three} from './Phone';

const FONTS: [string, string, string][] = [
  ['SuhailSans', 'thmanyahsans-Regular', '400'], ['SuhailSans', 'thmanyahsans-Medium', '500'],
  ['SuhailSans', 'thmanyahsans-Bold', '700'], ['SuhailSerif', 'thmanyahserifdisplay-Bold', '700'],
];
const hold = delayRender('fonts');
Promise.all(FONTS.map(async ([fam, file, weight]) => {
  document.fonts.add(await retry(() => new FontFace(fam, `url(${staticFile(`fonts/${file}.woff2`)})`, {weight}).load()));
})).then(() => continueRender(hold));

// One style for all words; they appear as they are spoken.
const POS = {low: [960, 905, 60, 1500], mid: [960, 470, 88, 1500], star: [960, 640, 88, 1500], alone: [1290, 500, 84, 900], side: [1300, 205, 66, 900], top: [960, 190, 84, 1600], end: [960, 520, 78, 1500], tag: [960, 665, 62, 1500]} as const;
const Words: React.FC<{l: Line}> = ({l}) => {
  const t = useT();
  if (!l.text || t < l.at - 0.2 || t > l.until + 0.3) return null;
  const [x, y, fs, w] = POS[l.pos], night = l.at < 25 || l.at > 42, out = tw(t, l.until, l.until + 0.28);
  let c = 0;
  return (
    <div dir="rtl" lang="ar" style={{position: 'absolute', left: x - w / 2, width: w, top: y, transform: `translateY(-50%) translateY(${-14 * out}px)`, textAlign: 'center', fontFamily: 'SuhailSerif', fontWeight: 700, fontSize: fs, lineHeight: 1.42, color: night ? IVORY : NAVY, opacity: 1 - out, textWrap: 'balance', textShadow: night ? '0 2px 30px rgba(8,10,24,.8)' : undefined}}>
      {l.text.split(' ').map((s, i) => {
        const a = l.at - 0.06 + (c / l.text.length) * l.dur * 0.9;
        c += s.length + 1;
        const k = tw(t, a, a + 0.38, 0, 1, OUT);
        return <React.Fragment key={i}><span style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 22}px)`}}>{s}</span>{' '}</React.Fragment>;
      })}
    </div>
  );
};

export const Film: React.FC<{voice: boolean}> = ({voice}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const wipe = tw(t, 11.3, 12.35);
  const m = wipe < 1 ? `radial-gradient(circle at ${STAR.x}px ${STAR.y}px, #000 ${Math.max(0, wipe * 1750 - 260)}px, transparent ${wipe * 1750}px)` : undefined;
  const old = tw(t, 53.2, 54.1) * (1 - tw(t, 56.1, 56.9)), end = tw(t, 56.0, 56.8);
  return (
    <AbsoluteFill style={{background: '#080A18', overflow: 'hidden'}}>
      {t < 12.4 && (
        <>
          <Plate src="plates/night.png" o={1} s={1.06 + 0.12 * (1 - tw(t, 0, 9))} y={20} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(8,10,24,.5),rgba(8,10,24,.1) 60%,rgba(8,10,24,.55))'}} />
          <Stars />
        </>
      )}
      <Opening />
      {t > 11.3 && t < 54.2 && (
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m}}>
          <Backdrop />
          {t > 45 && <Stars />}
        </div>
      )}
      <Plate src="plates/old.png" o={old} s={1.02 + 0.05 * tw(t, 53, 57.2, 0, 1, LIN)} />
      <Plate src="plates/night.png" o={end} s={1.02 + 0.04 * tw(t, 56, 60, 0, 1, LIN)} y={20} />
      {end > 0 && <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(8,10,24,.55),rgba(8,10,24,.35) 60%,rgba(8,10,24,.1))', opacity: end}} />}
      <Pages />
      <Phone />
      <Three />
      <Lifts />
      <Ask />
      <MyStars />
      <Tap />
      <GuideStar />
      <Logo t0={56.75} y={250} />
      {LINES.map((l) => <Words key={l.at} l={l} />)}
      {/* forces Chrome to repaint the whole picture every frame: without it a removed layer can stay on screen */}
      <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${Math.round(t * fps) % 2 ? 0.004 : 0.008})`}} />
      {voice && LINES.map((l, i) => (
        <Sequence key={i} from={Math.round(l.at * fps)} name={`VO ${i + 1}`}><Audio src={staticFile(`vo/${String(i + 1).padStart(2, '0')}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

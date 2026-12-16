import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const MOVE = Easing.bezier(0.45, 0, 0.12, 1); // the one curve used for every big move
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const LIN = (x: number) => x;
export const tw = (t: number, a: number, b: number, x = 0, y = 1, e: (n: number) => number = MOVE) =>
  interpolate(t, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const keys = (t: number, ks: number[][], i: number) => {
  if (t <= ks[0][0]) return ks[0][i];
  for (let n = 1; n < ks.length; n++) if (t <= ks[n][0]) return tw(t, ks[n - 1][0], ks[n][0], ks[n - 1][i], ks[n][i]);
  return ks[ks.length - 1][i];
};
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
export const NAVY = '#1D1F42', IVORY = '#F4EFE6', GOLD = '#F2B544';
// the local asset server drops a connection now and then; ask again instead of failing the render
export const retry = async <T,>(f: () => Promise<T>, n = 8): Promise<T> => {
  try {
    return await f();
  } catch (e) {
    if (n <= 0) throw e;
    await new Promise((r) => setTimeout(r, 250));
    return retry(f, n - 1);
  }
};

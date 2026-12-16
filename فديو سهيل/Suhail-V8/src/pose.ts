// Where the phone is in space, and where any point of its screen lands in the picture.
import {POSES} from './timeline';
import {keys} from './lib';

export const PW = 404, PH = (PW * 852) / 393, B = 12, U = PW / 393, P = 2200;
export const pose = (t: number) => {
  const k = (i: number) => keys(t, POSES, i);
  return {cx: k(1), cy: k(2) + 5 * Math.sin(t * 0.9), s: k(3), rx: k(4) + 0.8 * Math.sin(t * 0.55), ry: k(5) + 2.2 * Math.sin(t * 0.42), rz: k(6)};
};
// app points (393 x 852) -> film pixels, through the same 3D transform the phone has
export const at = (t: number, x: number, y: number) => {
  const p = pose(t), r = Math.PI / 180;
  let X = x * U - PW / 2, Y = y * U - PH / 2, Z = 0;
  [Y, Z] = [Y * Math.cos(p.rx * r) - Z * Math.sin(p.rx * r), Y * Math.sin(p.rx * r) + Z * Math.cos(p.rx * r)];
  [X, Z] = [X * Math.cos(p.ry * r) + Z * Math.sin(p.ry * r), -X * Math.sin(p.ry * r) + Z * Math.cos(p.ry * r)];
  [X, Y] = [X * Math.cos(p.rz * r) - Y * Math.sin(p.rz * r), X * Math.sin(p.rz * r) + Y * Math.cos(p.rz * r)];
  const f = P / (P - Z);
  return {x: p.cx + X * f * p.s, y: p.cy + Y * f * p.s, k: U * p.s * f, p};
};

// node scripts/sheet.mjs <out.png> <cols> <scale> t1 t2 ...   exact stills on one sheet
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [, , out, cols, scale, ...ts] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/bundle')});
const puppeteerInstance = await openBrowser('chrome', {chromiumOptions: {gl: 'angle'}});
const inputProps = {voice: false};
const composition = await selectComposition({serveUrl, id: 'Suhail16x9', inputProps, puppeteerInstance});
fs.rmSync('out/st', {recursive: true, force: true});
fs.mkdirSync('out/st', {recursive: true});
const q = ts.map((t, i) => [Math.round(+t * 60), i]);
await Promise.all([0, 1].map(async () => {
  let n;
  while ((n = q.shift())) await renderStill({composition, serveUrl, output: `out/st/${String(n[1]).padStart(3, '0')}.png`, frame: n[0], inputProps, puppeteerInstance, scale: +scale});
}));
await puppeteerInstance.close({silent: true});
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', 'out/st/%03d.png', '-vf', `tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6`, '-frames:v', '1', out]);

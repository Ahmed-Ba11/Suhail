// WebKit screenshots of showcase.html â€” node _shot.mjs <abs-html-path> <out-dir>
import { webkit } from 'playwright';
const [file, out] = process.argv.slice(2);
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 1360, height: 1000 }, deviceScaleFactor: 1 });
await p.goto('file:///' + file);
await p.waitForTimeout(5000);
const ph = await p.$$('.phone');
for (let i = 0; i < ph.length; i++) await ph[i].screenshot({ path: `${out}/phone-${i + 1}.png` });
for (const s of await p.$$('[data-cards] article:first-child .seg button[data-m=wide]')) await s.click();
await p.waitForTimeout(800);
for (let i = 3; i < 6; i++) await ph[i].screenshot({ path: `${out}/phone-${i + 1}-wide.png` });
await p.click('#pA [data-sheet]');
await p.waitForTimeout(700);
await ph[0].screenshot({ path: `${out}/phone-1-sheet.png` });
await p.click('#pA .sheet .later');
await p.$eval('#pA .screen', s => { s.scrollTop = 260; s.dispatchEvent(new Event('scroll')); });
await p.waitForTimeout(400);
await ph[0].screenshot({ path: `${out}/phone-1-scrolled.png` });
await b.close();


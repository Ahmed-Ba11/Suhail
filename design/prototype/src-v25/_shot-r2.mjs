// WebKit shots of round2.html — node _shot-r2.mjs <url> <out-dir>
import { webkit } from 'playwright';
const [url, out] = process.argv.slice(2);
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 1360, height: 1000 } });
const errs = [];
p.on('console', m => m.type() === 'error' && errs.push(m.text()));
p.on('pageerror', e => errs.push(String(e)));
await p.goto(url); await p.waitForTimeout(6000);
const ph = () => p.locator('.phone');
for (const [i, n] of [[0,'r2-home-a-jed'],[1,'r2-home-b-jed'],[2,'r2-card1'],[3,'r2-card2'],[4,'r2-card3']]) await ph().nth(i).screenshot({ path: `${out}/${n}.png` });
for (const i of [2,3,4]) await ph().nth(i).getByText('موسّع').first().click();
await p.waitForTimeout(1000);
for (const [i, n] of [[2,'r2-card1-open'],[3,'r2-card2-open'],[4,'r2-card3-open']]) await ph().nth(i).screenshot({ path: `${out}/${n}.png` });
for (const [c, n] of [['الرياض','ruh'],['مكة','mak']]) { await p.getByText(c, { exact: true }).first().click(); await p.waitForTimeout(1200); await ph().nth(0).screenshot({ path: `${out}/r2-home-a-${n}.png` }); }
await p.locator('.kt').screenshot({ path: `${out}/r2-khutak.png` });
console.log(errs.join('\n') || 'no errors');
await b.close();

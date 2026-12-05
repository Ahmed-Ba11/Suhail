// Hero photos → responsive AVIF + WebP (no upscaling). Source: public/hero/{city}.jpg (local, git-ignored).
// Run: node scripts/hero-images.mjs
import sharp from "sharp";

const CITIES = ["riyadh", "jeddah", "makkah"];
const WIDTHS = [480, 900];
for (const c of CITIES) {
  const src = `public/hero/${c}.jpg`;
  const { width } = await sharp(src).metadata();
  for (const w of WIDTHS.filter((w) => w <= width)) {
    const img = sharp(src).resize({ width: w });
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`public/hero/${c}-${w}.avif`);
    await img.clone().webp({ quality: 78, effort: 6 }).toFile(`public/hero/${c}-${w}.webp`);
  }
  console.log(c, "done");
}

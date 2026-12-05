// Rewrites the runtime `:root` block of src/app/tokens.css from src/lib/design/tokens.ts.
// Run: npx tsx scripts/emit-tokens.ts   (the @theme reset above the marker is kept as is)
import { readFileSync, writeFileSync } from "node:fs";
import { cssVars } from "../src/lib/design/tokens";

const file = "src/app/tokens.css";
const MARK = "/* ── runtime tokens";
const css = readFileSync(file, "utf8");
const head = css.includes(MARK) ? css.slice(0, css.indexOf(MARK)) : css.trimEnd() + "\n\n";
const body = Object.entries(cssVars).map(([k, val]) => `  --${k}: ${val};`).join("\n");
writeFileSync(
  file,
  `${head}${MARK}: hand-maintained in src/lib/design/tokens.ts, emitted by scripts/emit-tokens.ts ── */\n:root {\n${body}\n}\n`,
);
console.log(`tokens.css: ${Object.keys(cssVars).length} runtime tokens`);

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Design-system audit: screens (src/app pages and src/components/screens) may not carry raw colours, spacing,
 * radii or their own backdrop-filter. They compose src/components/ui and read tokens (var(--…)).
 * Allowed literals: 0, 1px hairlines, percentages, unitless numbers (line-height, flex, opacity, z-index).
 */
export function violations(raw: string): string[] {
  const src = raw.replace(/href=\{?["'`]#[^"'`]*["'`]\}?/g, ""); // in-page anchors are not colours
  const out: string[] = [];
  const LEN = "padding|margin|gap|rowGap|columnGap|inset|top|right|bottom|left|width|height|minWidth|minHeight|maxWidth|maxHeight|fontSize|borderRadius|letterSpacing";
  const rules: [RegExp, string][] = [
    [/#[0-9a-fA-F]{3,8}\b/g, "hex colour"],
    [/\brgba?\(|\bhsla?\(/g, "raw colour function"],
    [/backdrop-filter|backdropFilter|backdrop-blur/g, "manual backdrop-filter"],
    [/(?<![\w-])(?!1px\b)\d*\.?\d+px\b/g, "px literal"],
    [/(?<![\w-])\d*\.?\d+rem\b/g, "rem literal"],
    // React turns a bare number into px: style={{ padding: 12 }}
    [new RegExp(`(?<![\\w-])(?:${LEN})(?:Inline|Block|Top|Right|Bottom|Left|Start|End)*\\s*:\\s*-?(?!0(?![\\d.]))\\d*\\.?\\d+(?![\\w%.])`, "g"), "unitless length"],
  ];
  for (const [re, what] of rules) for (const m of src.matchAll(re)) out.push(`${what}: ${m[0]}`);
  return out;
}

function files(dir: string, exts: string[]): string[] {
  let acc: string[] = [];
  let names: string[] = [];
  try { names = readdirSync(dir); } catch { return acc; }
  for (const n of names) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) {
      if (/^src[\\/]app[\\/](api|dev|fonts)$/.test(p)) continue; // only the app's own api, dev catalogue and font files
      acc = acc.concat(files(p, exts));
    } else if (exts.some((e) => p.endsWith(e))) acc.push(p);
  }
  return acc;
}

describe("audit rules", () => {
  it("catch raw values", () => {
    expect(violations("color:#fff")).toHaveLength(1);
    expect(violations("background: rgba(0,0,0,.2)")).toHaveLength(1);
    expect(violations("-webkit-backdrop-filter: blur(4px)")).toHaveLength(2);
    expect(violations("padding: 12px")).toHaveLength(1);
    expect(violations("font-size: .875rem")).toHaveLength(1);
  });
  it("catch raw values hidden in inline style objects", () => {
    expect(violations(`<p style={{ color: "#1D1F42" }}>`)).toHaveLength(1);
    expect(violations(`<p style={{ padding: 12 }}>`)).toHaveLength(1);
    expect(violations(`<p style={{ borderRadius: 8, marginInline: 4 }}>`)).toHaveLength(2);
    expect(violations(`<div style={{ backdropFilter: "blur(4px)" }}>`)).toHaveLength(2);
    expect(violations(`<div className="backdrop-blur-md">`)).toHaveLength(1);
  });
  it("allow tokens, hairlines, unitless numbers and percentages", () => {
    expect(violations("padding: var(--s3); border-top: 1px solid var(--line); line-height: 1.5; width: 100%; z-index: 2")).toEqual([]);
    expect(violations(`<a href="#tokens" style={{ padding: 0, zIndex: 2, opacity: .5, flex: 1, lineHeight: 1.4 }}>`)).toEqual([]);
  });
});

describe("screens use the design system only", () => {
  const targets = [...files("src/app", [".tsx", ".ts", ".css"]), ...files("src/components/screens", [".tsx", ".ts", ".css"])]
    .filter((f) => !/tokens\.css$|globals\.css$|manifest\.ts$|sw\.ts$/.test(f));
  it.each(targets.length ? targets : ["(none yet)"])("%s", (f) => {
    if (f === "(none yet)") return;
    expect(violations(readFileSync(f, "utf8")), f).toEqual([]);
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cssVars } from "@/lib/design/tokens";
import { motion } from "@/lib/motion";

/** The one source: every TS constant must equal its CSS custom property in tokens.css (:root block). */
const css = readFileSync("src/app/tokens.css", "utf8");
const root = css.slice(css.indexOf(":root"));
const read = (name: string) => root.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();

describe("tokens parity (tokens.ts ⇄ tokens.css)", () => {
  it("every TS token exists in tokens.css with the same value", () => {
    for (const [name, value] of Object.entries(cssVars)) expect(read(name), name).toBe(value);
  });
  it("motion durations and curves are the CSS ones", () => {
    expect(read("dur-press")).toBe(`${motion.dur.press}ms`);
    expect(read("dur-panel")).toBe(`${motion.dur.panel}ms`);
    expect(read("out")).toBe(motion.ease.out);
    expect(read("spring")).toBe(motion.ease.spring);
    expect(read("press-btn")).toBe(String(motion.press.button));
    expect(read("press-card")).toBe(String(motion.press.card));
  });
  it("Tailwind's @theme carries no design values of its own (tokens.ts is the only source)", () => {
    const theme = css.slice(css.indexOf("@theme"), css.indexOf("}", css.indexOf("@theme")) + 1);
    const decls = [...theme.matchAll(/(--[\w*-]+)\s*:\s*([^;]+);/g)].map((m) => `${m[1]}: ${m[2]!.trim()}`);
    expect(decls).toEqual(["--*: initial"]);
  });
  it("core palette is the approved one", () => {
    expect(read("bg")).toBe("#F4EFE6");
    expect(read("navy")).toBe("#1D1F42");
    expect(read("ink")).toBe("#1F1D1A");
  });
});

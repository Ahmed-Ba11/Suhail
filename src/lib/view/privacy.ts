/**
 * The privacy page reads content/privacy-ar.md itself (approved text; every sentence is backed by code), so the app
 * can never drift from it. Only the user-facing parts: §2 the three lines, §3 questions and answers, §4 the promise.
 */
export type Run = { b: boolean; t: string };
export type Privacy = { three: Run[][]; qa: { q: string; a: Run[][] }[]; promise: string };

/** «**bold** rest» → runs; nothing else of markdown is kept (no links or HTML can come through) */
export function runs(line: string): Run[] {
  return line.split(/\*\*/).map((t, i) => ({ b: i % 2 === 1, t })).filter((r) => r.t);
}

function section(md: string, n: string): string {
  const parts = md.split(/^## /m);
  return parts.find((p) => p.startsWith(n)) ?? "";
}

export function parsePrivacy(md: string): Privacy {
  const three = section(md, "٢").split("\n").filter((l) => l.startsWith("- ")).map((l) => runs(l.slice(2).trim()));
  const qa = section(md, "٣").split(/^### /m).slice(1).map((block) => {
    const [q = "", ...rest] = block.split("\n");
    const a = rest.map((l) => l.trim()).filter((l) => l && l !== "---").map(runs);
    return { q: q.trim(), a };
  });
  const promise = (section(md, "٤").split("\n").find((l) => l.startsWith(">")) ?? "").replace(/^>\s*/, "").trim();
  return { three, qa, promise };
}

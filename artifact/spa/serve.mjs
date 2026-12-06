// Local static server for artifact/dist (testing only).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".json": "application/json" };
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/^([\\/])+/, "") || "index.html";
  try { const b = await readFile(join(ROOT, p)); r.writeHead(200, { "content-type": T[extname(p)] || "application/octet-stream", "cache-control": "no-store", "document-policy": "js-profiling" }); r.end(b); }
  catch { r.writeHead(404); r.end("not found"); }
}).listen(Number(process.env.PORT) || 8766, () => console.log("serving", ROOT));

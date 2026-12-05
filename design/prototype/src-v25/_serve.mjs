// Tiny static server for the prototype (glisse needs http://). node _serve.mjs <root> <port> [host, e.g. 0.0.0.0 for LAN]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
const [root = '.', port = 8766, host] = process.argv.slice(2);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
http.createServer(async (req, res) => {
  const rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (rel.startsWith('..')) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(join(root, rel)); res.writeHead(200, { 'Content-Type': types[extname(rel)] || 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-store' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(+port, host||'127.0.0.1');

#!/usr/bin/env node
// serve.mjs — a static file server with no dependencies and no cleverness.
//
//   node tools/serve.mjs             serves on 5400 + the case in story.json
//   PORT=5499 node tools/serve.mjs   overrides the port
//
// It refuses path traversal, sets a cache-free header, and serves four content
// types. That is the whole server. Nobody needs more to look at a scroll.

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// The port is data, not configuration: case 07 runs on 5407 whether the pair
// remembers to set anything or not.
async function portFor(repo) {
  if (process.env.PORT) return Number(process.env.PORT);
  try {
    const story = JSON.parse(await readFile(path.join(repo, 'story.json'), 'utf8'));
    const n = Number(story.case);
    if (Number.isInteger(n) && n >= 1 && n <= 26) return 5400 + n;
  } catch { /* fall through to the base port */ }
  return 5400;
}

const PORT = await portFor(HERE);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
  const target = path.resolve(HERE, rel);

  if (!target.startsWith(HERE + path.sep) && target !== path.join(HERE, 'index.html')) {
    return send(res, 403, 'forbidden');
  }

  try {
    const info = await stat(target);
    if (info.isDirectory()) return send(res, 404, 'not a file');
    const body = await readFile(target);
    res.writeHead(200, {
      'content-type': TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store',
      'content-length': body.length,
    });
    res.end(body);
  } catch {
    send(res, 404, `not found: ${rel}`);
  }
});

function send(res, code, body) {
  res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}

server.listen(PORT, () => {
  console.log(`CRP445 Long Scroll — http://localhost:${PORT}`);
  console.log(`serving ${HERE}`);
});

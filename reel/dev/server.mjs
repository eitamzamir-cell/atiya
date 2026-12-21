/**
 * שרת פיתוח מקומי: מגיש את public/ ומריץ את פונקציית ה-API כמו בנטליפיי,
 * עם אחסון על הדיסק במקום Netlify Blobs.
 *   REEL_ADMIN_KEY=1234 node dev/server.mjs
 */
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.env.REEL_LOCAL_STORE ||= path.join(root, '.local-store');
process.env.REEL_ADMIN_KEY ||= 'dev';
const { default: api } = await import('../netlify/functions/api/api.mjs');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const r = await api(new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    let p = url.pathname;
    if (p === '/' || p.startsWith('/s/')) p = '/index.html';
    const file = path.join(root, 'public', path.normalize(p));
    if (!file.startsWith(path.join(root, 'public'))) throw new Error('bad path');
    const data = await fs.readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch (e) {
    res.writeHead(404); res.end('not found');
  }
});

const port = Number(process.env.PORT || 8888);
server.listen(port, () => console.log(`סליל רץ על http://localhost:${port}  (סיסמה: ${process.env.REEL_ADMIN_KEY})`));

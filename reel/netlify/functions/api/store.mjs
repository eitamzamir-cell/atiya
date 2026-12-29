/**
 * סליל — שכבת האחסון.
 * בנטליפיי: Netlify Blobs (אחסון מובנה, בלי שירות חיצוני).
 * בפיתוח מקומי (REEL_LOCAL_STORE=<תיקייה>): אותו ממשק, על הדיסק.
 */
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const STORE = 'reel';
let cached = null;

export async function store() {
  if (cached) return cached;
  if (process.env.REEL_LOCAL_STORE) {
    cached = localStore(process.env.REEL_LOCAL_STORE);
    return cached;
  }
  const { getStore } = await import('@netlify/blobs');
  // נטליפיי מזריק את פרטי האחסון לפונקציות v2 אוטומטית. אם לא — נופלים לאסימון מפורש.
  const siteID = process.env.SITE_ID || process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_API_TOKEN || process.env.NETLIFY_BLOBS_TOKEN;
  cached = siteID && token
    ? getStore({ name: STORE, siteID, token, consistency: 'strong' })
    : getStore({ name: STORE, consistency: 'strong' });
  return cached;
}

/* ---------- אחסון מקומי לפיתוח ובדיקות ---------- */
function localStore(dir) {
  const file = (key) => path.join(dir, encodeURIComponent(key));
  const etagOf = (buf) => createHash('md5').update(buf).digest('hex');
  const read = async (key) => {
    try { return await fs.readFile(file(key)); } catch { return null; }
  };
  const convert = (buf, type) => {
    if (buf === null) return null;
    if (type === 'json') return JSON.parse(buf.toString('utf8'));
    if (type === 'arrayBuffer') return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return buf.toString('utf8');
  };
  const api = {
    async get(key, opts = {}) { return convert(await read(key), opts.type); },
    async getWithMetadata(key, opts = {}) {
      const buf = await read(key);
      if (buf === null) return null;
      return { data: convert(buf, opts.type), etag: etagOf(buf), metadata: {} };
    },
    async set(key, data, opts = {}) {
      await fs.mkdir(dir, { recursive: true });
      const cur = await read(key);
      if (opts.onlyIfNew && cur !== null) return { modified: false };
      if (opts.onlyIfMatch && (cur === null || etagOf(cur) !== opts.onlyIfMatch)) return { modified: false };
      const buf = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data instanceof ArrayBuffer ? data : data.buffer ?? data);
      await fs.writeFile(file(key), buf);
      return { modified: true, etag: etagOf(buf) };
    },
    async setJSON(key, value, opts) { return api.set(key, JSON.stringify(value), opts); },
    async delete(key) { await fs.rm(file(key), { force: true }); },
  };
  return api;
}

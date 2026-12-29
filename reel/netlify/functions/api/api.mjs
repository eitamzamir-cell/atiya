/**
 * סליל — ה-API כולו בפונקציה אחת.
 *
 *  GET    /api/check                      בדיקת סיסמת בעלים
 *  GET    /api/library                    כל הספרייה (בעלים)
 *  POST   /api/op                         שינוי בספרייה (בעלים) — {op, ...}
 *  PUT    /api/upload/<track>/<n>         העלאת מקטע של קובץ שמע (בעלים)
 *  GET    /api/audio/<track>/<n>[?s=tok]  הורדת מקטע (בעלים, או קישור שיתוף שמכסה את השיר)
 *  GET    /api/share/<token>              מה שקישור שיתוף חושף — ורק את זה
 *
 * הרשאות: לבעלים יש סיסמה אחת (REEL_ADMIN_KEY). מי שמקבל קישור שיתוף רואה
 * רק את התיקייה/הפלייליסט/השיר שהקישור מצביע עליו, והשרת בודק את זה בכל בקשה.
 */
import { randomBytes, timingSafeEqual, scryptSync, createHash } from 'node:crypto';
import { store } from './store.mjs';

export const config = { path: '/api/*' };

const LIB = 'library.json';
const MAX_CHUNK = 4.5 * 1024 * 1024;
const ID_RE = /^[a-z0-9]{6,40}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
const fail = (status, error) => json({ error }, status);

const newId = () => randomBytes(9).toString('hex');
const newToken = () => randomBytes(18).toString('base64url');
/* ---------- סיסמאות לקישורי שיתוף ----------
 * נשמר רק גיבוב (scrypt) של הסיסמה. מי שמזין סיסמה נכונה מקבל "מפתח גישה"
 * שנגזר מהגיבוב ומהקישור, והוא נשלח עם כל בקשה. שינוי או הסרה של הסיסמה
 * מבטלים מיד את כל המפתחות הישנים.
 */
const hashPass = (pw) => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(String(pw), salt, 32).toString('hex')}`;
};
const checkPass = (pw, stored) => {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const a = scryptSync(String(pw), salt, 32), b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
};
const accessKey = (share) => createHash('sha256').update(`${share.passHash}|${share.token}`).digest('base64url').slice(0, 32);
const safeEq = (x, y) => { const a = Buffer.from(String(x)), b = Buffer.from(String(y)); return a.length === b.length && timingSafeEqual(a, b); };
/** האם הבקשה רשאית להיכנס לקישור הזה */
const shareOpen = (req, share) => !share.passHash || isOwner(req) || safeEq(req.headers.get('x-share-key') || '', accessKey(share));
/** מה שהבעלים רואה: בלי הגיבוב, רק האם יש סיסמה */
const ownerView = (lib) => ({ ...lib, shares: lib.shares.map(({ passHash, ...s }) => ({ ...s, hasPassword: !!passHash })) });

const emptyLib = () => ({ v: 1, folders: [], tracks: [], playlists: [], shares: [] });

function isOwner(req) {
  const want = process.env.REEL_ADMIN_KEY || '';
  const got = req.headers.get('x-reel-key') || '';
  if (!want || !got) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function readLib() {
  const s = await store();
  const r = await s.getWithMetadata(LIB, { type: 'json' });
  return r ? { lib: { ...emptyLib(), ...r.data }, etag: r.etag } : { lib: emptyLib(), etag: null };
}

/** קריאה-שינוי-כתיבה עם בדיקת גרסה, כדי ששתי פעולות במקביל לא ידרסו זו את זו */
async function mutate(fn) {
  const s = await store();
  for (let attempt = 0; attempt < 6; attempt++) {
    const { lib, etag } = await readLib();
    const result = await fn(lib);
    const opts = etag ? { onlyIfMatch: etag } : { onlyIfNew: true };
    const w = await s.setJSON(LIB, lib, opts);
    if (w.modified) return { lib, result };
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  throw Object.assign(new Error('הספרייה עסוקה, נסו שוב'), { status: 409 });
}

const clean = (v, max = 120) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);

/** השירים שקישור שיתוף מכסה */
function shareTracks(lib, share) {
  if (share.kind === 'folder') return lib.tracks.filter((t) => t.folderId === share.targetId);
  if (share.kind === 'track') return lib.tracks.filter((t) => t.id === share.targetId);
  if (share.kind === 'playlist') {
    const pl = lib.playlists.find((p) => p.id === share.targetId);
    if (!pl) return [];
    const byId = new Map(lib.tracks.map((t) => [t.id, t]));
    return pl.trackIds.map((id) => byId.get(id)).filter(Boolean);
  }
  return [];
}

function shareName(lib, share) {
  const list = share.kind === 'folder' ? lib.folders : share.kind === 'playlist' ? lib.playlists : lib.tracks;
  const t = list.find((x) => x.id === share.targetId);
  return t ? t.name ?? t.title : null;
}

const publicTrack = (t) => ({
  id: t.id, title: t.title, artist: t.artist || '', duration: t.duration, chunks: t.chunks,
  peaks: t.peaks, mime: t.mime, fileName: t.fileName, size: t.size,
});

/* ---------------- פעולות על הספרייה ---------------- */
const OPS = {
  createFolder(lib, { name }) {
    const f = { id: newId(), name: clean(name) || 'תיקייה חדשה', created: Date.now() };
    lib.folders.push(f);
    return f;
  },
  renameFolder(lib, { id, name }) {
    const f = lib.folders.find((x) => x.id === id);
    if (!f) throw httpErr(404, 'אין תיקייה כזו');
    f.name = clean(name) || f.name;
    return f;
  },
  deleteFolder(lib, { id }) {
    // השירים לא נמחקים — הם עוברים ל"ללא תיקייה"
    lib.folders = lib.folders.filter((x) => x.id !== id);
    lib.tracks.forEach((t) => { if (t.folderId === id) t.folderId = null; });
    lib.shares = lib.shares.filter((s) => !(s.kind === 'folder' && s.targetId === id));
    return true;
  },
  createTrack(lib, { track }) {
    if (!track || !ID_RE.test(track.id || '')) throw httpErr(400, 'מזהה שיר לא תקין');
    if (lib.tracks.some((t) => t.id === track.id)) throw httpErr(409, 'השיר כבר קיים');
    const folderId = lib.folders.some((f) => f.id === track.folderId) ? track.folderId : null;
    const t = {
      id: track.id,
      title: clean(track.title) || 'ללא שם',
      artist: clean(track.artist),
      folderId,
      duration: Number(track.duration) || 0,
      size: Number(track.size) || 0,
      chunks: Math.max(1, Math.min(2000, Number(track.chunks) | 0)),
      mime: clean(track.mime, 60),
      fileName: clean(track.fileName, 200),
      peaks: Array.isArray(track.peaks) ? track.peaks.slice(0, 400).map((n) => Math.max(0, Math.min(100, n | 0))) : [],
      created: Date.now(),
    };
    lib.tracks.push(t);
    return t;
  },
  updateTrack(lib, { id, title, artist, folderId }) {
    const t = lib.tracks.find((x) => x.id === id);
    if (!t) throw httpErr(404, 'אין שיר כזה');
    if (title !== undefined) t.title = clean(title) || t.title;
    if (artist !== undefined) t.artist = clean(artist);
    if (folderId !== undefined) t.folderId = lib.folders.some((f) => f.id === folderId) ? folderId : null;
    return t;
  },
  deleteTrack(lib, { id }) {
    const t = lib.tracks.find((x) => x.id === id);
    if (!t) return null;
    lib.tracks = lib.tracks.filter((x) => x.id !== id);
    lib.playlists.forEach((p) => { p.trackIds = p.trackIds.filter((x) => x !== id); });
    lib.shares = lib.shares.filter((s) => !(s.kind === 'track' && s.targetId === id));
    return t; // המקטעים נמחקים אחרי שהספרייה נשמרה
  },
  createPlaylist(lib, { name, trackIds }) {
    const p = {
      id: newId(), name: clean(name) || 'פלייליסט חדש', created: Date.now(),
      trackIds: (Array.isArray(trackIds) ? trackIds : []).filter((id) => lib.tracks.some((t) => t.id === id)),
    };
    lib.playlists.push(p);
    return p;
  },
  updatePlaylist(lib, { id, name, trackIds }) {
    const p = lib.playlists.find((x) => x.id === id);
    if (!p) throw httpErr(404, 'אין פלייליסט כזה');
    if (name !== undefined) p.name = clean(name) || p.name;
    if (Array.isArray(trackIds)) p.trackIds = trackIds.filter((tid) => lib.tracks.some((t) => t.id === tid));
    return p;
  },
  addToPlaylist(lib, { id, trackIds }) {
    const p = lib.playlists.find((x) => x.id === id);
    if (!p) throw httpErr(404, 'אין פלייליסט כזה');
    for (const tid of trackIds || []) {
      if (lib.tracks.some((t) => t.id === tid) && !p.trackIds.includes(tid)) p.trackIds.push(tid);
    }
    return p;
  },
  deletePlaylist(lib, { id }) {
    lib.playlists = lib.playlists.filter((x) => x.id !== id);
    lib.shares = lib.shares.filter((s) => !(s.kind === 'playlist' && s.targetId === id));
    return true;
  },
  createShare(lib, { kind, targetId, allowDownload, password }) {
    if (!['folder', 'playlist', 'track'].includes(kind)) throw httpErr(400, 'סוג שיתוף לא מוכר');
    const list = kind === 'folder' ? lib.folders : kind === 'playlist' ? lib.playlists : lib.tracks;
    if (!list.some((x) => x.id === targetId)) throw httpErr(404, 'אין מה לשתף');
    const s = { token: newToken(), kind, targetId, allowDownload: !!allowDownload, created: Date.now() };
    if (password && String(password).trim()) s.passHash = hashPass(String(password).trim().slice(0, 100));
    lib.shares.push(s);
    return s;
  },
  updateShare(lib, { token, allowDownload, password }) {
    const s = lib.shares.find((x) => x.token === token);
    if (!s) throw httpErr(404, 'אין קישור כזה');
    if (allowDownload !== undefined) s.allowDownload = !!allowDownload;
    if (password !== undefined) {
      const pw = String(password ?? '').trim().slice(0, 100);
      if (pw) s.passHash = hashPass(pw); else delete s.passHash; // ריק = הסרת הסיסמה
    }
    return s;
  },
  deleteShare(lib, { token }) {
    lib.shares = lib.shares.filter((x) => x.token !== token);
    return true;
  },
};

function httpErr(status, message) {
  return Object.assign(new Error(message), { status });
}

/* ---------------- הנתב ---------------- */
export default async function handler(req) {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const [route, a, b] = parts;

  try {
    if (route === 'check' && req.method === 'GET') {
      if (!process.env.REEL_ADMIN_KEY) return fail(503, 'לא הוגדרה סיסמת בעלים (REEL_ADMIN_KEY)');
      return isOwner(req) ? json({ ok: true }) : fail(401, 'סיסמה שגויה');
    }

    if (route === 'library' && req.method === 'GET') {
      if (!isOwner(req)) return fail(401, 'נדרשת סיסמה');
      const { lib } = await readLib();
      return json(ownerView(lib));
    }

    if (route === 'op' && req.method === 'POST') {
      if (!isOwner(req)) return fail(401, 'נדרשת סיסמה');
      const body = await req.json().catch(() => ({}));
      const fn = OPS[body.op];
      if (!fn) return fail(400, 'פעולה לא מוכרת');
      const { lib, result } = await mutate((l) => fn(l, body));
      if (body.op === 'deleteTrack' && result) {
        const s = await store();
        await Promise.all(
          Array.from({ length: result.chunks }, (_, i) => s.delete(`audio/${result.id}/${i}`).catch(() => {})),
        );
      }
      // הגיבוב של הסיסמה לא יוצא מהשרת
      const out = result && typeof result === 'object' && 'passHash' in result
        ? (({ passHash, ...r }) => ({ ...r, hasPassword: true }))(result)
        : result && typeof result === 'object' && body.op.endsWith('Share') ? { ...result, hasPassword: false } : result;
      return json({ result: out, lib: ownerView(lib) });
    }

    if (route === 'upload' && req.method === 'PUT') {
      if (!isOwner(req)) return fail(401, 'נדרשת סיסמה');
      const n = Number(b);
      if (!ID_RE.test(a || '') || !Number.isInteger(n) || n < 0 || n > 2000) return fail(400, 'כתובת לא תקינה');
      const buf = await req.arrayBuffer();
      if (!buf.byteLength) return fail(400, 'מקטע ריק');
      if (buf.byteLength > MAX_CHUNK) return fail(413, 'מקטע גדול מדי');
      const s = await store();
      await s.set(`audio/${a}/${n}`, buf);
      return json({ ok: true, bytes: buf.byteLength });
    }

    if (route === 'audio' && req.method === 'GET') {
      const n = Number(b);
      if (!ID_RE.test(a || '') || !Number.isInteger(n) || n < 0) return fail(400, 'כתובת לא תקינה');
      if (!isOwner(req)) {
        const tok = url.searchParams.get('s') || '';
        if (!TOKEN_RE.test(tok)) return fail(401, 'אין הרשאה');
        const { lib } = await readLib();
        const share = lib.shares.find((x) => x.token === tok);
        if (!share || !shareTracks(lib, share).some((t) => t.id === a)) return fail(403, 'אין הרשאה');
        if (!shareOpen(req, share)) return fail(401, 'נדרשת סיסמה');
      }
      const s = await store();
      const data = await s.get(`audio/${a}/${n}`, { type: 'arrayBuffer' });
      if (!data) return fail(404, 'לא נמצא');
      return new Response(data, {
        headers: {
          'content-type': 'application/octet-stream',
          // מקטע לעולם לא משתנה — שיר חדש מקבל מזהה חדש
          'cache-control': 'private, max-age=31536000, immutable',
        },
      });
    }

    // הזנת סיסמה לקישור: מחזיר מפתח גישה
    if (route === 'share' && b === 'unlock' && req.method === 'POST') {
      if (!TOKEN_RE.test(a || '')) return fail(404, 'הקישור לא קיים');
      const { lib } = await readLib();
      const share = lib.shares.find((x) => x.token === a);
      if (!share) return fail(404, 'הקישור לא קיים או שבוטל');
      if (!share.passHash) return json({ key: '' });
      const { password } = await req.json().catch(() => ({}));
      if (!password || !checkPass(String(password).trim(), share.passHash)) {
        await new Promise((r) => setTimeout(r, 600)); // מאט ניחושים
        return fail(401, 'הסיסמה לא נכונה');
      }
      return json({ key: accessKey(share) });
    }

    if (route === 'share' && req.method === 'GET') {
      if (!TOKEN_RE.test(a || '')) return fail(404, 'הקישור לא קיים');
      const { lib } = await readLib();
      const share = lib.shares.find((x) => x.token === a);
      if (!share) return fail(404, 'הקישור לא קיים או שבוטל');
      const name = shareName(lib, share);
      if (name === null) return fail(404, 'הקישור לא קיים או שבוטל');
      if (!shareOpen(req, share)) return json({ kind: share.kind, name, needPassword: true }, 401);
      return json({
        kind: share.kind,
        name,
        allowDownload: share.allowDownload,
        tracks: shareTracks(lib, share).map(publicTrack),
      });
    }

    return fail(404, 'לא נמצא');
  } catch (e) {
    console.error(e);
    return fail(e.status || 500, e.status ? e.message : 'שגיאת שרת');
  }
}

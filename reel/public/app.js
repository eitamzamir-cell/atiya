/* סליל — האפליקציה */

/* ================= כלים ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
};
const fmtLong = (s) => {
  const m = Math.round(s / 60);
  return m < 60 ? `${m} דק׳` : `${Math.floor(m / 60)} שע׳ ${m % 60} דק׳`;
};
const plural = (n, one, many) => (n === 1 ? one : `${n} ${many}`);
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, '0')).join('');
function hue(id) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
// עטיפות בגווני כחול וחום בלבד
const artStyle = (id) => { const h = hue(id); const h1 = h & 1 ? 205 + (h >> 3) % 32 : 18 + (h >> 3) % 18; return `--h1:${h1};--h2:${214 + (h >> 7) % 16}`; };
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const ICON = {
  more: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M10.6 9.2 5.4 4 4 5.4l5.2 5.2 1.4-1.4zM14.5 4l2 2L4 18.6 5.4 20 18 7.5l2 2V4h-5.5zm.3 9.4-1.4 1.4 3.1 3.1-2 2.1H20v-5.5l-2 2-3.2-3.1z"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm7-16-6 6h4v6h4v-6h4l-6-6z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.8-3.5a3 3 0 0 0 0-1.4l6.8-3.5A3 3 0 1 0 15 7l-6.8 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM8.5 19.5a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1 1.4 1.4-2.1 2.1a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1 1.4 1.4-2.1 2.1a4.5 4.5 0 0 1-3.1 1.4zm8.1-5.2-1.4-1.4 2.1-2.1a2.5 2.5 0 0 0-3.5-3.5l-2.1 2.1-1.4-1.4 2.1-2.1a4.5 4.5 0 0 1 6.4 6.4l-2.2 2z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M3 17.2V21h3.8L17.8 9.9l-3.7-3.7L3 17.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7L20.7 7z"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M3 6h13v2H3zm0 5h13v2H3zm0 5h9v2H3zm15-5v6.3a2.5 2.5 0 1 0 2 2.4V13h2v-2h-4z"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm14-11h-4V3H9v6H5l7 7 7-7z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M7 14l5-5 5 5z"/></svg>',
  dn: '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 11h14v2H5z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2z"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M10 17l1.4-1.4L8.8 13H20v-2H8.8l2.6-2.6L10 7l-5 5 5 5zM4 5h8V3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8v-2H4V5z"/></svg>',
  reel: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="3" /><circle cx="16" cy="8.5" r="2.6"/><circle cx="22.5" cy="19.8" r="2.6"/><circle cx="9.5" cy="19.8" r="2.6"/></svg>',
  remove: '<svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z"/></svg>',
  handle: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9h16v2H4zm0 4h16v2H4z"/></svg>',
};

/* ================= מצב ================= */
const S = {
  key: localStorage.getItem('reel.key') || '',
  owner: false,
  lib: null,
  share: null,            // { token, data }
  filter: '',
  queue: [], qi: -1, queueLabel: '', queueRoute: '',
};

/* ================= הודעות וחלונות ================= */
function toast(msg, opts = {}) {
  const el = document.createElement('div');
  el.className = 'toast' + (opts.err ? ' err' : '');
  el.innerHTML = `<div class="msg">${esc(msg)}</div>${opts.progress ? '<div class="bar"><i></i></div>' : ''}`;
  $('#toasts').append(el);
  const api = {
    set(text, p) { if (text) $('.msg', el).textContent = text; if (p !== undefined && $('.bar i', el)) $('.bar i', el).style.width = `${Math.round(p * 100)}%`; },
    close(delay = 0) { setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = 0; setTimeout(() => el.remove(), 300); }, delay); },
  };
  if (!opts.progress) api.close(opts.ms || 2600);
  return api;
}

function modal(html, { onMount } = {}) {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
  $('#modalRoot').append(back);
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  const m = $('.modal', back);
  onMount?.(m, close);
  return { el: m, close };
}

function ask(title, { value = '', placeholder = '', ok = 'שמירה', text = '' } = {}) {
  return new Promise((resolve) => {
    modal(`<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}
      <form><input class="field" value="${esc(value)}" placeholder="${esc(placeholder)}" maxlength="120" autocomplete="off">
      <div class="acts"><button class="btn primary">${esc(ok)}</button><button type="button" class="btn" data-x>ביטול</button></div></form>`, {
      onMount(m, close) {
        const input = $('input', m);
        setTimeout(() => { input.focus(); input.select(); }, 50);
        $('form', m).onsubmit = (e) => { e.preventDefault(); close(); resolve(input.value.trim() || null); };
        $('[data-x]', m).onclick = () => { close(); resolve(null); };
      },
    });
  });
}

function confirmBox(title, text, ok = 'מחיקה') {
  return new Promise((resolve) => {
    modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p>
      <div class="acts"><button class="btn primary danger" data-ok>${esc(ok)}</button><button class="btn" data-x>ביטול</button></div>`, {
      onMount(m, close) {
        $('[data-ok]', m).onclick = () => { close(); resolve(true); };
        $('[data-x]', m).onclick = () => { close(); resolve(false); };
      },
    });
  });
}

/** תפריט פעולות: items = [{icon, label, run, danger} | 'sep'] */
function menu(items, head = '') {
  modal(`${head}<div class="menu-list">${items.map((it, i) => it === 'sep' ? '<div class="sep"></div>'
    : `<button data-i="${i}" class="${it.danger ? 'danger' : ''}">${ICON[it.icon] || ''}<span>${esc(it.label)}</span></button>`).join('')}</div>`, {
    onMount(m, close) {
      m.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b) return;
        close();
        items[+b.dataset.i].run();
      });
    },
  });
}

/* ================= שרת ================= */
async function api(path, { method = 'GET', body, raw } = {}) {
  const headers = {};
  if (S.key) headers['x-reel-key'] = S.key;
  if (S.share?.access) headers['x-share-key'] = S.share.access;
  if (body !== undefined && !raw) headers['content-type'] = 'application/json';
  const r = await fetch(`/api/${path}`, { method, headers, body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined });
  if (!r.ok) {
    let msg = `שגיאה ${r.status}`;
    try { msg = (await r.json()).error || msg; } catch {}
    throw Object.assign(new Error(msg), { status: r.status });
  }
  return r;
}

let opChain = Promise.resolve();
/** פעולה על הספרייה. פעולות רצות אחת-אחת כדי לא לדרוס זו את זו */
function op(name, args = {}) {
  const run = opChain.then(async () => {
    const r = await (await api('op', { method: 'POST', body: { op: name, ...args } })).json();
    S.lib = r.lib;
    return r.result;
  });
  opChain = run.catch(() => {});
  return run.then((res) => { render(); return res; }, (e) => { toast(e.message, { err: true }); throw e; });
}

/* ================= מטמון אופליין (IndexedDB) ================= */
const cache = {
  db: null,
  open() {
    if (this.db) return this.db;
    this.db = new Promise((res, rej) => {
      const r = indexedDB.open('reel', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('audio');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return this.db;
  },
  async get(id) {
    try {
      const db = await this.open();
      return await new Promise((res) => { const q = db.transaction('audio').objectStore('audio').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); });
    } catch { return null; }
  },
  async put(id, buf) {
    try {
      const db = await this.open();
      await new Promise((res) => { const t = db.transaction('audio', 'readwrite'); t.objectStore('audio').put(buf, id); t.oncomplete = res; t.onerror = res; });
    } catch {}
  },
  async del(id) {
    try { const db = await this.open(); db.transaction('audio', 'readwrite').objectStore('audio').delete(id); } catch {}
  },
};

const inflight = new Map();
/** מביא את קובץ השמע (מהמטמון, או במקטעים מהשרת) */
function trackBytes(t, onProgress) {
  if (inflight.has(t.id)) return inflight.get(t.id);
  const p = (async () => {
    const hit = await cache.get(t.id);
    if (hit) return hit;
    const parts = new Array(t.chunks);
    let done = 0, next = 0;
    const q = S.share ? `?s=${encodeURIComponent(S.share.token)}` : '';
    const worker = async () => {
      while (next < t.chunks) {
        const i = next++;
        for (let attempt = 0; ; attempt++) {
          try {
            parts[i] = await (await api(`audio/${t.id}/${i}${q}`)).arrayBuffer();
            break;
          } catch (e) {
            if (attempt >= 3 || e.status === 403 || e.status === 401) throw e;
            await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          }
        }
        done++;
        onProgress?.(done / t.chunks);
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, t.chunks) }, worker));
    const total = parts.reduce((a, b) => a + b.byteLength, 0);
    const out = new Uint8Array(total);
    let o = 0;
    for (const b of parts) { out.set(new Uint8Array(b), o); o += b.byteLength; }
    cache.put(t.id, out.buffer);
    return out.buffer;
  })();
  inflight.set(t.id, p);
  p.finally(() => inflight.delete(t.id));
  return p;
}

/* ================= עזרי ספרייה ================= */
const trackById = (id) => (S.share ? S.share.data.tracks : S.lib?.tracks || []).find((t) => t.id === id);
const folderName = (id) => S.lib?.folders.find((f) => f.id === id)?.name || '';
const totalDur = (list) => list.reduce((a, t) => a + (t.duration || 0), 0);
const shareUrl = (token) => `${location.origin}/s/${token}`;

function miniWave(peaks) {
  if (!peaks?.length) return '';
  const n = 48, w = 100 / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const v = peaks[Math.floor((i / n) * peaks.length)] / 100;
    const h = Math.max(1.5, v * 26);
    d += `M${(i * w + w * 0.2).toFixed(2)} ${(14 - h / 2).toFixed(2)}h${(w * 0.6).toFixed(2)}v${h.toFixed(2)}h-${(w * 0.6).toFixed(2)}z`;
  }
  return `<svg class="mini-wave" viewBox="0 0 100 28" preserveAspectRatio="none"><path d="${d}"/></svg>`;
}

function trackRows(list, ctx) {
  if (!list.length) return '';
  return `<div class="tracks" data-ctx="${esc(ctx)}">${list.map((t, i) => `
    <div class="row" data-tid="${t.id}" data-i="${i}" ${ctx.startsWith('p:') && S.owner ? 'draggable="true"' : ''}>
      <div class="num"><span>${i + 1}</span><span class="eq"><i></i><i></i><i></i></span></div>
      <div class="art" style="${artStyle(t.id)}"></div>
      <div class="meta"><div class="title">${esc(t.title)}</div><div class="sub">${esc([t.artist, S.owner && !ctx.startsWith('f:') ? folderName(t.folderId) : ''].filter(Boolean).join(' · ') || '\u00a0')}</div></div>
      <div class="wave-cell">${miniWave(t.peaks)}</div>
      <div class="dur">${fmt(t.duration)}</div>
      <button class="icon-btn more" data-act="trackMenu" aria-label="אפשרויות">${ICON.more}</button>
    </div>`).join('')}</div>`;
}

/* ================= תצוגות ================= */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [name, id] = h.split('/');
  return { name: name || 'library', id };
}

function render() {
  const view = $('#view');
  if (S.share) return renderShare(view);
  if (!S.owner) return renderLogin(view);
  const r = route();
  $('#tabs').hidden = false;
  const tab = { library: 'library', folders: 'folders', f: 'folders', playlists: 'playlists', p: 'playlists', links: 'links' }[r.name] || 'library';
  $$('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  $('#topMid').innerHTML = r.name === 'library' ? `<input class="search" id="search" type="search" placeholder="חיפוש שיר…" value="${esc(S.filter)}">` : '';
  $('#topActions').innerHTML = `<button class="btn primary sm" data-act="upload">${ICON.upload}<span>העלאה</span></button>
    <button class="icon-btn" data-act="appMenu" aria-label="עוד">${ICON.more}</button>`;
  const s = $('#search');
  if (s) s.oninput = () => { S.filter = s.value; renderLibraryList(); };

  if (r.name === 'f') view.innerHTML = folderView(r.id);
  else if (r.name === 'p') view.innerHTML = playlistView(r.id);
  else if (r.name === 'folders') view.innerHTML = foldersView();
  else if (r.name === 'playlists') view.innerHTML = playlistsView();
  else if (r.name === 'links') view.innerHTML = linksView();
  else { view.innerHTML = libraryView(); renderLibraryList(); }
  markNow();
}

function libraryView() {
  const n = S.lib.tracks.length;
  if (!n) return emptyState('הספרייה ריקה', 'גררו לכאן קבצי שמע או לחצו על העלאה. MP3, WAV, M4A, FLAC.', 'upload', 'העלאת שירים');
  return `<div class="section-head"><h2>כל השירים</h2><div class="hero-sub">${n} שירים · ${fmtLong(totalDur(S.lib.tracks))}</div></div><div id="libList"></div>`;
}
function libraryTracks() {
  const q = S.filter.trim().toLowerCase();
  const list = [...S.lib.tracks].sort((a, b) => b.created - a.created);
  return q ? list.filter((t) => `${t.title} ${t.artist} ${folderName(t.folderId)}`.toLowerCase().includes(q)) : list;
}
function renderLibraryList() {
  const el = $('#libList');
  if (!el) return;
  const list = libraryTracks();
  el.innerHTML = list.length ? trackRows(list, 'lib') : '<div class="empty">לא נמצא שום דבר</div>';
  markNow();
}

function emptyState(title, text, act, btn) {
  return `<div class="empty">${ICON.reel}<h3>${esc(title)}</h3><div>${esc(text)}</div>${act ? `<button class="btn primary" data-act="${act}">${esc(btn)}</button>` : ''}</div>`;
}

function foldersView() {
  const cards = S.lib.folders.map((f) => {
    const list = S.lib.tracks.filter((t) => t.folderId === f.id);
    return `<a class="card" href="#/f/${f.id}"><div class="art" style="${artStyle(f.id)}"></div><b>${esc(f.name)}</b><small>${list.length} שירים</small></a>`;
  }).join('');
  return `<div class="section-head"><h2>תיקיות</h2></div>
    <div class="grid">${cards}<button class="card new" data-act="newFolder"><div class="art">${ICON.plus}</div><b>תיקייה חדשה</b><small>&nbsp;</small></button></div>`;
}

function playlistsView() {
  const cards = S.lib.playlists.map((p) => `<a class="card" href="#/p/${p.id}"><div class="art" style="${artStyle(p.id)}"></div><b>${esc(p.name)}</b><small>${p.trackIds.length} שירים</small></a>`).join('');
  return `<div class="section-head"><h2>פלייליסטים</h2></div>
    <div class="grid">${cards}<button class="card new" data-act="newPlaylist"><div class="art">${ICON.plus}</div><b>פלייליסט חדש</b><small>&nbsp;</small></button></div>`;
}

function heroBlock({ id, kicker, name, list, actions }) {
  return `<div class="hero"><div class="art xl" style="${artStyle(id)}"></div><div class="hero-meta">
    <div class="hero-kicker">${kicker}</div><h1>${esc(name)}</h1>
    <div class="hero-sub">${list.length} שירים${list.length ? ` · ${fmtLong(totalDur(list))}` : ''}</div>
    <div class="hero-actions">${list.length ? `<button class="btn primary" data-act="playAll">${ICON.play}<span>נגן</span></button><button class="btn" data-act="shuffleAll">${ICON.shuffle}<span>ערבוב</span></button>` : ''}${actions}</div>
  </div></div>`;
}

function folderView(id) {
  const f = S.lib.folders.find((x) => x.id === id);
  if (!f) return emptyState('התיקייה לא קיימת', 'אולי נמחקה.', null);
  const list = S.lib.tracks.filter((t) => t.folderId === id).sort((a, b) => a.created - b.created);
  const shared = S.lib.shares.some((s) => s.kind === 'folder' && s.targetId === id);
  return heroBlock({
    id, kicker: `תיקייה${shared ? ' · משותפת' : ''}`, name: f.name, list,
    actions: `<button class="btn" data-act="upload" data-folder="${id}">${ICON.upload}<span>העלאה לכאן</span></button>
      <button class="btn" data-act="shareTarget" data-kind="folder" data-id="${id}">${ICON.share}<span>שיתוף</span></button>
      <button class="icon-btn" data-act="folderMenu" data-id="${id}" aria-label="עוד">${ICON.more}</button>`,
  }) + (list.length ? trackRows(list, `f:${id}`) : emptyState('התיקייה ריקה', 'גררו לכאן קבצים או העלו ישירות לתיקייה.', null));
}

function playlistView(id) {
  const p = S.lib.playlists.find((x) => x.id === id);
  if (!p) return emptyState('הפלייליסט לא קיים', 'אולי נמחק.', null);
  const list = p.trackIds.map(trackById).filter(Boolean);
  const shared = S.lib.shares.some((s) => s.kind === 'playlist' && s.targetId === id);
  return heroBlock({
    id, kicker: `פלייליסט${shared ? ' · משותף' : ''}`, name: p.name, list,
    actions: `<button class="btn" data-act="addTracks" data-id="${id}">${ICON.plus}<span>הוספת שירים</span></button>
      <button class="btn" data-act="shareTarget" data-kind="playlist" data-id="${id}">${ICON.share}<span>שיתוף</span></button>
      <button class="icon-btn" data-act="playlistMenu" data-id="${id}" aria-label="עוד">${ICON.more}</button>`,
  }) + (list.length ? trackRows(list, `p:${id}`) : emptyState('עוד אין כאן שירים', 'הוסיפו שירים מהספרייה, או מתפריט של כל שיר.', null));
}

const KIND = { folder: 'תיקייה', playlist: 'פלייליסט', track: 'שיר' };
function targetName(kind, id) {
  const list = kind === 'folder' ? S.lib.folders : kind === 'playlist' ? S.lib.playlists : S.lib.tracks;
  const t = list.find((x) => x.id === id);
  return t ? t.name ?? t.title : '—';
}
function linksView() {
  const shares = [...S.lib.shares].sort((a, b) => b.created - a.created);
  if (!shares.length) return emptyState('אין קישורים פעילים', 'שתפו תיקייה, פלייליסט או שיר — ומי שמקבל את הקישור יראה רק את מה ששיתפתם.', null);
  return `<div class="section-head"><h2>קישורים פעילים</h2></div><div class="links">${shares.map((s) => `
    <div class="link-row" data-token="${s.token}">
      <div class="art sm" style="${artStyle(s.targetId)}"></div>
      <div class="meta"><span class="kind">${KIND[s.kind]}${s.hasPassword ? ' · 🔒 עם סיסמה' : ''}${s.allowDownload ? ' · הורדה מותרת' : ''}</span><b>${esc(targetName(s.kind, s.targetId))}</b><code>${esc(shareUrl(s.token))}</code></div>
      <div class="acts"><button class="btn sm" data-act="copyLink">${ICON.copy}<span>העתקה</span></button><button class="icon-btn" data-act="linkMenu" aria-label="עוד">${ICON.more}</button></div>
    </div>`).join('')}</div>`;
}

/* ---------- כניסה ---------- */
function renderLogin(view, err = '') {
  $('#tabs').hidden = true;
  $('#topMid').innerHTML = ''; $('#topActions').innerHTML = '';
  view.innerHTML = `<div class="login"><div class="reel-big">${ICON.reel}</div><h1 dir="ltr">808AM</h1><p>הספרייה הפרטית שלך. מאטים, מאיצים, משנים טון — ומשתפים רק את מה שבוחרים.</p>
    <form id="loginForm"><input type="password" id="pw" placeholder="סיסמה" autocomplete="current-password" autofocus><button class="btn primary">כניסה</button><div class="err">${esc(err)}</div></form></div>`;
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    S.key = $('#pw').value;
    try {
      await api('check');
      localStorage.setItem('reel.key', S.key);
      await boot();
    } catch (er) {
      S.key = '';
      renderLogin(view, er.message);
    }
  };
}

/* ---------- תצוגת שיתוף ---------- */
function renderShare(view) {
  $('#tabs').hidden = true;
  $('#topMid').innerHTML = `<span class="shared-badge">${ICON.lock}<span>קישור פרטי — רק מה ששותף איתך</span></span>`;
  $('#topActions').innerHTML = '';
  const d = S.share.data;
  if (d.error) { view.innerHTML = emptyState('הקישור לא זמין', d.error, null); return; }
  if (d.needPassword) return renderShareLock(view, d);
  const kicker = { folder: 'תיקייה ששותפה איתך', playlist: 'פלייליסט ששותף איתך', track: 'שיר ששותף איתך' }[d.kind];
  view.innerHTML = heroBlock({
    id: S.share.token, kicker, name: d.name, list: d.tracks,
    actions: d.allowDownload && d.tracks.length > 1 ? `<button class="btn" data-act="downloadAll">${ICON.down}<span>הורדת הכל</span></button>` : '',
  }) + (d.tracks.length ? trackRows(d.tracks, 'share') : emptyState('אין כאן שירים עדיין', '', null));
  markNow();
}

/** מסך סיסמה לקישור שיתוף מוגן */
function renderShareLock(view, d, err = '') {
  const kicker = { folder: 'תיקייה ששותפה איתך', playlist: 'פלייליסט ששותף איתך', track: 'שיר ששותף איתך' }[d.kind] || '';
  view.innerHTML = `<div class="login share-lock"><div class="art xl" style="${artStyle(S.share.token)}"></div>
    <div class="hero-kicker">${kicker}</div><h2>${esc(d.name)}</h2>
    <p>${ICON.lock} כדי להאזין צריך את הסיסמה שקיבלת יחד עם הקישור.</p>
    <form id="lockForm"><input type="text" id="sharePw" placeholder="סיסמה" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus>
    <button class="btn primary">כניסה</button><div class="err">${esc(err)}</div></form></div>`;
  $('#lockForm').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#lockForm button'); btn.disabled = true;
    try {
      const r = await api(`share/${S.share.token}/unlock`, { method: 'POST', body: { password: $('#sharePw').value } });
      S.share.access = (await r.json()).key;
      localStorage.setItem(`reel.share.${S.share.token}`, S.share.access);
      await loadShare();
      render();
    } catch (er) { renderShareLock(view, d, er.message); }
  };
}

/** טוען את מה שהקישור חושף. 401 עם needPassword = מוגן בסיסמה */
async function loadShare() {
  const headers = {};
  if (S.key) headers['x-reel-key'] = S.key;
  if (S.share.access) headers['x-share-key'] = S.share.access;
  try {
    const r = await fetch(`/api/share/${S.share.token}`, { headers });
    const d = await r.json().catch(() => ({}));
    if (r.ok) S.share.data = d;
    else if (d.needPassword) {
      if (S.share.access) { localStorage.removeItem(`reel.share.${S.share.token}`); S.share.access = ''; } // הסיסמה הוחלפה
      S.share.data = { ...d, tracks: [] };
    } else S.share.data = { error: d.error || `שגיאה ${r.status}`, tracks: [], name: '' };
  } catch (e) { S.share.data = { error: e.message, tracks: [], name: '' }; }
}

/* ================= אירועים בתצוגה ================= */
function listFromCtx(ctx) {
  if (ctx === 'share') return S.share.data.tracks;
  if (ctx === 'lib') return libraryTracks();
  const [k, id] = ctx.split(':');
  if (k === 'f') return S.lib.tracks.filter((t) => t.folderId === id).sort((a, b) => a.created - b.created);
  if (k === 'p') return (S.lib.playlists.find((p) => p.id === id)?.trackIds || []).map(trackById).filter(Boolean);
  return [];
}
function ctxLabel(ctx) {
  if (ctx === 'share') return S.share.data.name;
  if (ctx === 'lib') return 'כל השירים';
  const [k, id] = ctx.split(':');
  if (k === 'f') return folderName(id);
  if (k === 'p') return S.lib.playlists.find((p) => p.id === id)?.name || '';
  return '';
}
function currentViewList() {
  const r = route();
  if (S.share) return { list: S.share.data.tracks, ctx: 'share' };
  if (r.name === 'f') return { list: listFromCtx(`f:${r.id}`), ctx: `f:${r.id}` };
  if (r.name === 'p') return { list: listFromCtx(`p:${r.id}`), ctx: `p:${r.id}` };
  return { list: libraryTracks(), ctx: 'lib' };
}

document.addEventListener('click', async (e) => {
  const actEl = e.target.closest('[data-act]');
  const row = e.target.closest('.row');
  if (actEl) {
    const act = actEl.dataset.act;
    const ds = actEl.dataset;
    switch (act) {
      case 'upload': pickFiles(ds.folder || (route().name === 'f' ? route().id : null)); return;
      case 'appMenu': return appMenu();
      case 'newFolder': { const name = await ask('תיקייה חדשה', { placeholder: 'שם התיקייה', ok: 'יצירה' }); if (name) { const f = await op('createFolder', { name }); location.hash = `#/f/${f.id}`; } return; }
      case 'newPlaylist': { const name = await ask('פלייליסט חדש', { placeholder: 'שם הפלייליסט', ok: 'יצירה' }); if (name) { const p = await op('createPlaylist', { name }); location.hash = `#/p/${p.id}`; } return; }
      case 'playAll': case 'shuffleAll': {
        const { list, ctx } = currentViewList();
        if (!list.length) return;
        let q = [...list];
        if (act === 'shuffleAll') for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
        return Player.playQueue(q, 0, ctxLabel(ctx));
      }
      case 'trackMenu': { const t = trackById(row.dataset.tid); const ctx = row.closest('.tracks').dataset.ctx; return trackMenu(t, ctx, +row.dataset.i); }
      case 'shareTarget': return shareDialog(ds.kind, ds.id);
      case 'folderMenu': return folderMenu(ds.id);
      case 'playlistMenu': return playlistMenu(ds.id);
      case 'addTracks': return addTracksDialog(ds.id);
      case 'copyLink': return copyText(shareUrl(actEl.closest('.link-row').dataset.token));
      case 'linkMenu': return linkMenu(S.lib.shares.find((s) => s.token === actEl.closest('.link-row').dataset.token));
      case 'downloadAll': for (const t of S.share.data.tracks) await download(t); return;
    }
    return;
  }
  if (row) {
    const ctx = row.closest('.tracks').dataset.ctx;
    const list = listFromCtx(ctx);
    const i = list.findIndex((t) => t.id === row.dataset.tid);
    if (Player.current?.id === row.dataset.tid) { Player.toggle(); return; }
    Player.playQueue(list, i, ctxLabel(ctx));
  }
});

window.addEventListener('hashchange', () => { if (!S.share) render(); window.scrollTo(0, 0); });

/* ---------- גרירה לשינוי סדר בפלייליסט ---------- */
let dragTid = null;
document.addEventListener('dragstart', (e) => {
  const row = e.target.closest?.('.row[draggable]');
  if (!row) return;
  dragTid = row.dataset.tid; row.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
});
document.addEventListener('dragover', (e) => {
  const row = e.target.closest?.('.row[draggable]');
  if (!dragTid || !row) return;
  e.preventDefault();
  $$('.drop-before').forEach((x) => x.classList.remove('drop-before'));
  row.classList.add('drop-before');
});
document.addEventListener('drop', (e) => {
  const row = e.target.closest?.('.row[draggable]');
  if (!dragTid || !row) return;
  e.preventDefault();
  const pid = row.closest('.tracks').dataset.ctx.slice(2);
  const p = S.lib.playlists.find((x) => x.id === pid);
  const ids = p.trackIds.filter((x) => x !== dragTid);
  ids.splice(ids.indexOf(row.dataset.tid), 0, dragTid);
  op('updatePlaylist', { id: pid, trackIds: ids });
});
document.addEventListener('dragend', () => { dragTid = null; $$('.dragging,.drop-before').forEach((x) => x.classList.remove('dragging', 'drop-before')); });

/* ================= תפריטים ================= */
function trackMenu(t, ctx, index) {
  const head = `<div class="menu-head"><div class="art sm" style="${artStyle(t.id)}"></div><div><b>${esc(t.title)}</b><small>${fmt(t.duration)}</small></div></div>`;
  if (S.share) {
    const items = [{ icon: 'play', label: 'נגן', run: () => Player.playQueue(S.share.data.tracks, index, S.share.data.name) }];
    if (S.share.data.allowDownload) items.push({ icon: 'down', label: 'הורדה', run: () => download(t) });
    return menu(items, head);
  }
  const items = [
    { icon: 'play', label: 'נגן הבא בתור', run: () => Player.playNext(t) },
    { icon: 'edit', label: 'שינוי שם', run: async () => {
      const title = await ask('שם השיר', { value: t.title });
      if (title) await op('updateTrack', { id: t.id, title });
    } },
    { icon: 'edit', label: t.artist ? 'שינוי אמן' : 'הוספת אמן', run: async () => {
      const artist = await ask('אמן', { value: t.artist || '' });
      if (artist !== null) await op('updateTrack', { id: t.id, artist });
    } },
    { icon: 'folder', label: 'העברה לתיקייה', run: () => moveDialog(t) },
    { icon: 'list', label: 'הוספה לפלייליסט', run: () => addToPlaylistDialog([t.id]) },
  ];
  if (ctx.startsWith('p:')) {
    const pid = ctx.slice(2);
    const p = S.lib.playlists.find((x) => x.id === pid);
    const move = (d) => { const ids = [...p.trackIds]; const j = index + d; if (j < 0 || j >= ids.length) return; [ids[index], ids[j]] = [ids[j], ids[index]]; op('updatePlaylist', { id: pid, trackIds: ids }); };
    items.push('sep',
      { icon: 'up', label: 'הזזה למעלה', run: () => move(-1) },
      { icon: 'dn', label: 'הזזה למטה', run: () => move(1) },
      { icon: 'remove', label: 'הסרה מהפלייליסט', run: () => op('updatePlaylist', { id: pid, trackIds: p.trackIds.filter((_, i) => i !== index) }) });
  }
  items.push('sep',
    { icon: 'share', label: 'שיתוף השיר', run: () => shareDialog('track', t.id) },
    { icon: 'down', label: 'הורדה', run: () => download(t) },
    { icon: 'trash', label: 'מחיקה', danger: true, run: async () => {
      if (await confirmBox('למחוק את השיר?', `"${t.title}" יימחק לגמרי, כולל מפלייליסטים וקישורים.`)) {
        await op('deleteTrack', { id: t.id }); cache.del(t.id); toast('השיר נמחק');
      }
    } });
  menu(items, head);
}

function folderMenu(id) {
  const f = S.lib.folders.find((x) => x.id === id);
  menu([
    { icon: 'edit', label: 'שינוי שם', run: async () => { const name = await ask('שם התיקייה', { value: f.name }); if (name) op('renameFolder', { id, name }); } },
    { icon: 'list', label: 'הכל לפלייליסט', run: () => addToPlaylistDialog(S.lib.tracks.filter((t) => t.folderId === id).map((t) => t.id)) },
    'sep',
    { icon: 'trash', label: 'מחיקת התיקייה', danger: true, run: async () => {
      if (await confirmBox('למחוק את התיקייה?', 'השירים עצמם לא יימחקו — הם יעברו ל"כל השירים". קישורי שיתוף לתיקייה יבוטלו.')) {
        await op('deleteFolder', { id }); location.hash = '#/folders';
      }
    } },
  ]);
}

function playlistMenu(id) {
  const p = S.lib.playlists.find((x) => x.id === id);
  menu([
    { icon: 'edit', label: 'שינוי שם', run: async () => { const name = await ask('שם הפלייליסט', { value: p.name }); if (name) op('updatePlaylist', { id, name }); } },
    'sep',
    { icon: 'trash', label: 'מחיקת הפלייליסט', danger: true, run: async () => {
      if (await confirmBox('למחוק את הפלייליסט?', 'השירים יישארו בספרייה. קישורי שיתוף לפלייליסט יבוטלו.')) {
        await op('deletePlaylist', { id }); location.hash = '#/playlists';
      }
    } },
  ]);
}

function linkMenu(s) {
  menu([
    { icon: 'down', label: s.allowDownload ? 'לחסום הורדה' : 'לאפשר הורדה', run: () => op('updateShare', { token: s.token, allowDownload: !s.allowDownload }) },
    { icon: 'lock', label: s.hasPassword ? 'שינוי הסיסמה' : 'הוספת סיסמה', run: () => setSharePassword(s) },
    ...(s.hasPassword ? [{ icon: 'remove', label: 'הסרת הסיסמה', run: () => removeSharePassword(s) }] : []),
    { icon: 'link', label: 'פתיחת הקישור', run: () => window.open(shareUrl(s.token), '_blank') },
    'sep',
    { icon: 'trash', label: 'ביטול הקישור', danger: true, run: async () => {
      if (await confirmBox('לבטל את הקישור?', 'מי שקיבל אותו לא יוכל יותר לפתוח אותו.', 'ביטול הקישור')) op('deleteShare', { token: s.token });
    } },
  ]);
}

function appMenu() {
  menu([
    { icon: 'trash', label: 'ניקוי מטמון אופליין', run: async () => { indexedDB.deleteDatabase('reel'); cache.db = null; toast('המטמון נוקה'); } },
    { icon: 'logout', label: 'יציאה', run: () => { localStorage.removeItem('reel.key'); location.reload(); } },
  ]);
}

function moveDialog(t) {
  const opts = [{ id: '', name: 'ללא תיקייה' }, ...S.lib.folders];
  modal(`<h3>העברה לתיקייה</h3><div class="menu-list">${opts.map((f) => `<button data-f="${f.id}">${ICON.folder}<span>${esc(f.name)}${f.id === (t.folderId || '') ? ' ✓' : ''}</span></button>`).join('')}
    <div class="sep"></div><button data-new>${ICON.plus}<span>תיקייה חדשה…</span></button></div>`, {
    onMount(m, close) {
      m.addEventListener('click', async (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        close();
        if (b.hasAttribute('data-new')) {
          const name = await ask('תיקייה חדשה', { placeholder: 'שם התיקייה', ok: 'יצירה' });
          if (!name) return;
          const f = await op('createFolder', { name });
          await op('updateTrack', { id: t.id, folderId: f.id });
        } else await op('updateTrack', { id: t.id, folderId: b.dataset.f || null });
        toast('הועבר');
      });
    },
  });
}

function addToPlaylistDialog(trackIds) {
  if (!trackIds.length) return;
  modal(`<h3>הוספה לפלייליסט</h3><div class="menu-list">${S.lib.playlists.map((p) => `<button data-p="${p.id}">${ICON.list}<span>${esc(p.name)}</span></button>`).join('')}
    ${S.lib.playlists.length ? '<div class="sep"></div>' : ''}<button data-new>${ICON.plus}<span>פלייליסט חדש…</span></button></div>`, {
    onMount(m, close) {
      m.addEventListener('click', async (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        close();
        if (b.hasAttribute('data-new')) {
          const name = await ask('פלייליסט חדש', { placeholder: 'שם הפלייליסט', ok: 'יצירה' });
          if (name) await op('createPlaylist', { name, trackIds });
        } else await op('addToPlaylist', { id: b.dataset.p, trackIds });
        toast('נוסף לפלייליסט');
      });
    },
  });
}

function addTracksDialog(pid) {
  const p = S.lib.playlists.find((x) => x.id === pid);
  const list = [...S.lib.tracks].sort((a, b) => b.created - a.created);
  if (!list.length) return toast('אין עדיין שירים בספרייה');
  modal(`<h3>הוספת שירים ל"${esc(p.name)}"</h3><input class="field" placeholder="חיפוש…" data-q>
    <div class="menu-list" data-list>${list.map((t) => `<label class="check" style="padding:6px 12px;margin:0" data-name="${esc((t.title + ' ' + (t.artist || '')).toLowerCase())}"><input type="checkbox" value="${t.id}" ${p.trackIds.includes(t.id) ? 'checked disabled' : ''}><span>${esc(t.title)}</span></label>`).join('')}</div>
    <div class="acts" style="margin-top:14px"><button class="btn primary" data-ok>הוספה</button><button class="btn" data-x>ביטול</button></div>`, {
    onMount(m, close) {
      $('[data-q]', m).oninput = (e) => { const q = e.target.value.toLowerCase(); $$('[data-name]', m).forEach((l) => { l.style.display = l.dataset.name.includes(q) ? '' : 'none'; }); };
      $('[data-x]', m).onclick = close;
      $('[data-ok]', m).onclick = async () => {
        const ids = $$('input[type=checkbox]:checked:not(:disabled)', m).map((c) => c.value);
        close();
        if (ids.length) { await op('addToPlaylist', { id: pid, trackIds: ids }); toast(`נוספו ${ids.length} שירים`); }
      };
    },
  });
}

/* ---------- שיתוף ---------- */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(text.includes('\n') ? 'הקישור והסיסמה הועתקו' : 'הקישור הועתק'); }
  catch { await ask('העתיקו את הקישור', { value: text, ok: 'סגירה' }); }
}

/** הטקסט לשליחה: הקישור, ואם יש — גם הסיסמה */
const shareMessage = (token, pw) => (pw ? `${shareUrl(token)}\nסיסמה: ${pw}` : shareUrl(token));

async function setSharePassword(s) {
  if (!s) return;
  const pw = await ask(s.hasPassword ? 'סיסמה חדשה לקישור' : 'סיסמה לקישור', {
    placeholder: 'הסיסמה שתיתן לאנשים', ok: 'שמירה',
    text: s.hasPassword ? 'מי שנכנס עם הסיסמה הקודמת יצטרך להזין את החדשה.' : 'מי שיפתח את הקישור יצטרך להזין אותה לפני שישמע משהו.',
  });
  if (!pw) return;
  await op('updateShare', { token: s.token, password: pw });
  copyText(shareMessage(s.token, pw));
}

async function removeSharePassword(s) {
  if (!s) return;
  if (await confirmBox('להסיר את הסיסמה?', 'כל מי שיש לו את הקישור יוכל להאזין בלי סיסמה.', 'הסרת הסיסמה')) {
    await op('updateShare', { token: s.token, password: '' });
    toast('הסיסמה הוסרה');
  }
}

function shareDialog(kind, id) {
  const name = targetName(kind, id);
  const draw = (m, close) => {
    const links = S.lib.shares.filter((s) => s.kind === kind && s.targetId === id);
    m.innerHTML = `<h3>שיתוף ${KIND[kind]}: ${esc(name)}</h3>
      <p>מי שמקבל את הקישור יוכל להאזין רק ל${kind === 'folder' ? 'שירים שבתיקייה הזו' : kind === 'playlist' ? 'שירים שבפלייליסט הזה' : 'שיר הזה'} — ולא יראה שום דבר אחר בספרייה. אפשר לבטל כל קישור בכל רגע.</p>
      ${links.map((s) => `<div class="share-link" data-token="${s.token}"><code>${esc(shareUrl(s.token))}</code>
        <button class="icon-btn" data-a="copy" title="העתקה">${ICON.copy}</button>
        ${navigator.share ? `<button class="icon-btn" data-a="send" title="שליחה">${ICON.share}</button>` : ''}
        <button class="icon-btn" data-a="revoke" title="ביטול">${ICON.trash}</button></div>
        <div class="link-opts" data-token="${s.token}">
          <label class="check"><input type="checkbox" data-a="dl" data-token="${s.token}" ${s.allowDownload ? 'checked' : ''}> לאפשר הורדה</label>
          <span class="pw-state">${s.hasPassword ? `${ICON.lock}<span>עם סיסמה</span>` : '<span>בלי סיסמה</span>'}</span>
          <button class="btn sm" data-a="pw">${s.hasPassword ? 'שינוי סיסמה' : 'הוספת סיסמה'}</button>
          ${s.hasPassword ? '<button class="btn sm" data-a="nopw">הסרה</button>' : ''}
        </div>`).join('')}
      <div class="new-link">
        <b>${links.length ? 'קישור נוסף' : 'קישור חדש'}</b>
        <input class="field" id="newPw" type="text" placeholder="סיסמה (לא חובה)" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false">
        <label class="check"><input type="checkbox" id="allowDl"> לאפשר הורדת הקבצים</label>
      </div>
      <div class="acts"><button class="btn primary" data-a="create">${ICON.link}<span>יצירת קישור</span></button><button class="btn" data-a="close">סגירה</button></div>`;
  };
  modal('', {
    onMount(m, close) {
      draw(m, close);
      m.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const tok = b.closest('[data-token]')?.dataset.token || b.dataset.token;
        const a = b.dataset.a;
        if (a === 'close') return close();
        if (a === 'copy') return copyText(shareUrl(tok));
        if (a === 'send') return navigator.share({ title: name, url: shareUrl(tok) }).catch(() => {});
        if (a === 'revoke') { if (await confirmBox('לבטל את הקישור?', 'מי שקיבל אותו לא יוכל יותר לפתוח אותו.', 'ביטול הקישור')) { await op('deleteShare', { token: tok }); draw(m, close); } return; }
        if (a === 'dl') { await op('updateShare', { token: tok, allowDownload: b.checked }); return; }
        if (a === 'pw') { await setSharePassword(S.lib.shares.find((x) => x.token === tok)); draw(m, close); return; }
        if (a === 'nopw') { await removeSharePassword(S.lib.shares.find((x) => x.token === tok)); draw(m, close); return; }
        if (a === 'create') {
          const pw = $('#newPw', m).value.trim();
          const s = await op('createShare', { kind, targetId: id, allowDownload: $('#allowDl', m)?.checked || false, password: pw });
          draw(m, close);
          copyText(shareMessage(s.token, pw));
        }
      });
    },
  });
}

async function download(t) {
  const tt = toast(`מכין להורדה: ${t.title}`, { progress: true });
  try {
    const buf = await trackBytes(t, (p) => tt.set(null, p));
    const url = URL.createObjectURL(new Blob([buf], { type: t.mime || 'audio/mpeg' }));
    const a = document.createElement('a');
    a.href = url; a.download = t.fileName || `${t.title}.mp3`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    tt.close();
  } catch (e) { tt.set(`ההורדה נכשלה: ${e.message}`); tt.close(3000); }
}

/* ================= העלאה ================= */
const CHUNK = 3 * 1024 * 1024;
let uploadFolder = null;
function pickFiles(folderId) {
  uploadFolder = folderId;
  $('#filePick').value = '';
  $('#filePick').click();
}
$('#filePick').onchange = (e) => uploadFiles([...e.target.files], uploadFolder);

let dragDepth = 0;
const isFileDrag = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
window.addEventListener('dragenter', (e) => { if (!S.owner || S.share || !isFileDrag(e)) return; dragDepth++; document.body.classList.add('dragover'); });
window.addEventListener('dragleave', (e) => { if (!isFileDrag(e)) return; if (--dragDepth <= 0) { dragDepth = 0; document.body.classList.remove('dragover'); } });
window.addEventListener('dragover', (e) => { if (isFileDrag(e)) e.preventDefault(); });
window.addEventListener('drop', (e) => {
  if (!isFileDrag(e)) return;
  e.preventDefault(); dragDepth = 0; document.body.classList.remove('dragover');
  if (!S.owner || S.share) return;
  const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|flac|ogg|aiff?)$/i.test(f.name));
  if (!files.length) return toast('אלה לא קבצי שמע', { err: true });
  uploadFiles(files, route().name === 'f' ? route().id : null);
});

function peaksOf(audio, n = 240) {
  const chans = Array.from({ length: audio.numberOfChannels }, (_, c) => audio.getChannelData(c));
  const len = audio.length, step = Math.max(1, Math.floor(len / n));
  const out = [];
  let max = 0;
  for (let i = 0; i < n; i++) {
    let m = 0;
    const s = i * step, e = Math.min(len, s + step);
    for (const ch of chans) for (let k = s; k < e; k += 4) { const v = Math.abs(ch[k]); if (v > m) m = v; }
    out.push(m); if (m > max) max = m;
  }
  return out.map((v) => Math.round((v / (max || 1)) * 100));
}

function titleFrom(name) {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const m = base.match(/^(.+?)\s+-\s+(.+)$/);
  return m ? { artist: m[1], title: m[2] } : { artist: '', title: base };
}

let uploading = Promise.resolve();
function uploadFiles(files, folderId) {
  if (!files.length) return;
  uploading = uploading.then(() => uploadBatch(files, folderId));
}
async function uploadBatch(files, folderId) {
  const tt = toast('מתכונן…', { progress: true });
  let ok = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const label = `${files.length > 1 ? `${i + 1}/${files.length} · ` : ''}${f.name}`;
    tt.set(`מנתח ${label}`, 0);
    try {
      const buf = await f.arrayBuffer();
      let audio;
      try { audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf.slice(0)); }
      catch { throw new Error('הדפדפן לא מצליח לקרוא את הקובץ הזה'); }
      const id = rid();
      const chunks = Math.ceil(buf.byteLength / CHUNK);
      let done = 0, next = 0;
      const worker = async () => {
        while (next < chunks) {
          const c = next++;
          const part = buf.slice(c * CHUNK, Math.min(buf.byteLength, (c + 1) * CHUNK));
          for (let attempt = 0; ; attempt++) {
            try { await api(`upload/${id}/${c}`, { method: 'PUT', body: part, raw: true }); break; }
            catch (e) { if (attempt >= 3 || e.status === 401) throw e; await new Promise((r) => setTimeout(r, 500 * (attempt + 1))); }
          }
          done++;
          tt.set(`מעלה ${label}`, done / chunks);
        }
      };
      await Promise.all(Array.from({ length: Math.min(3, chunks) }, worker));
      const meta = titleFrom(f.name);
      await op('createTrack', { track: {
        id, ...meta, folderId, duration: audio.duration, size: buf.byteLength, chunks,
        mime: f.type || 'audio/mpeg', fileName: f.name, peaks: peaksOf(audio),
      } });
      cache.put(id, buf);
      ok++;
    } catch (e) {
      toast(`${f.name}: ${e.message}`, { err: true, ms: 5000 });
    }
  }
  tt.set(ok ? `הועלו ${plural(ok, 'שיר אחד', 'שירים')}` : 'שום דבר לא הועלה', 1);
  tt.close(1800);
}

/* ================= סרגל גלילה "נמתח" ================= */
class Ruler {
  constructor(el, o) {
    Object.assign(this, { detents: [], snap: 0, step: 0.01, label: (v) => v, ...o });
    this.el = el;
    this.value = o.value;
    this.visual = o.value;
    this.canvas = document.createElement('canvas');
    const needle = document.createElement('div'); needle.className = 'needle';
    el.append(this.canvas, needle);
    el.tabIndex = 0;
    new ResizeObserver(() => this.resize()).observe(el);
    this.bind();
  }
  resize() {
    const r = this.el.getBoundingClientRect(), d = devicePixelRatio || 1;
    this.w = r.width; this.h = r.height;
    this.canvas.width = r.width * d; this.canvas.height = r.height * d;
    this.ctx = this.canvas.getContext('2d'); this.ctx.setTransform(d, 0, 0, d, 0, 0);
    this.draw();
  }
  draw() {
    const { ctx, w, h } = this;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, v = this.visual, ppu = this.ppu;
    const lo = v - cx / ppu - this.minor, hi = v + cx / ppu + this.minor;
    const start = Math.ceil(lo / this.minor);
    ctx.font = '600 12px "Cinzel", "Bona Nova", serif';
    ctx.textAlign = 'center';
    for (let k = start; k * this.minor <= hi; k++) {
      const t = +(k * this.minor).toFixed(6);
      const x = cx + (t - v) * ppu;
      const isMajor = Math.abs(t / this.major - Math.round(t / this.major)) < 1e-6;
      const isMid = this.mid && Math.abs(t / this.mid - Math.round(t / this.mid)) < 1e-6;
      const out = t < this.min - 1e-9 || t > this.max + 1e-9;
      const isDef = Math.abs(t - this.def) < 1e-6;
      const th = isMajor ? 22 : isMid ? 14 : 8;
      ctx.fillStyle = isDef ? '#ecb880' : out ? 'rgba(157,184,220,.08)' : isMajor ? 'rgba(246,243,234,.8)' : 'rgba(157,184,220,.38)';
      ctx.shadowBlur = isDef ? 10 : 0; ctx.shadowColor = 'rgba(236,184,128,.9)';
      ctx.fillRect(Math.round(x) - (isMajor ? 1 : 0.5), h - 8 - th, isMajor ? 2 : 1, th);
      if (isMajor && !out) {
        ctx.fillStyle = isDef ? '#ecb880' : 'rgba(157,184,220,.75)';
        ctx.fillText(this.tick(t), x, h - 36);
      }
    }
  }
  set(v, { visual } = {}) { this.value = clamp(v, this.min, this.max); this.visual = visual ?? this.value; this.draw(); }
  emit(v) {
    const nv = clamp(v, this.min, this.max);
    this.visual = v; this.draw();
    if (nv !== this.value) { this.value = nv; this.onChange(nv); }
  }
  rubber(raw) {
    // מעבר לקצה — מתנגד כמו גומי
    if (raw > this.max) return this.max + Math.tanh((raw - this.max) * this.ppu / 120) * 60 / this.ppu;
    if (raw < this.min) return this.min - Math.tanh((this.min - raw) * this.ppu / 120) * 60 / this.ppu;
    return raw;
  }
  stopAnim() { cancelAnimationFrame(this.raf); this.raf = 0; }
  animateTo(target, dur = 320) {
    this.stopAnim();
    const from = this.visual, t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      this.emit(from + (target - from) * ease(k));
      if (k < 1) this.raf = requestAnimationFrame(tick); else { this.raf = 0; this.emit(target); }
    };
    this.raf = requestAnimationFrame(tick);
  }
  settle() {
    let v = clamp(this.visual, this.min, this.max);
    for (const d of this.detents) if (Math.abs(v - d) <= this.snap) v = d;
    if (Math.abs(v - this.visual) > 1e-6) this.animateTo(v, 260);
  }
  bind() {
    const el = this.el;
    let x0 = 0, v0 = 0, samples = [], dragging = false, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (this.locked?.()) return;
      this.stopAnim();
      dragging = true; moved = false;
      x0 = e.clientX; v0 = this.visual; samples = [{ t: performance.now(), x: e.clientX }];
      el.setPointerCapture(e.pointerId); el.classList.add('grab');
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - x0) > 3) moved = true;
      // לגרור שמאלה = ערכים גבוהים יותר מגיעים למחוג
      const raw = v0 - (e.clientX - x0) / this.ppu;
      this.emit(this.rubber(raw));
      samples.push({ t: performance.now(), x: e.clientX });
      if (samples.length > 6) samples.shift();
    });
    const up = (e) => {
      if (!dragging) return;
      dragging = false; el.classList.remove('grab');
      const a = samples[0], b = samples[samples.length - 1];
      const dt = b.t - a.t;
      let vel = dt > 0 && performance.now() - b.t < 80 ? -(b.x - a.x) / dt / this.ppu : 0; // יחידות למ"ש
      if (!moved) vel = 0;
      // תנופה
      let last = performance.now();
      const fling = (now) => {
        const step = now - last; last = now;
        let v = this.visual + vel * step;
        if (v > this.max || v < this.min) { vel *= Math.pow(0.6, step / 16); v = this.rubber(v); }
        vel *= Math.pow(0.93, step / 16);
        this.emit(v);
        if (Math.abs(vel * this.ppu) > 0.02) this.raf = requestAnimationFrame(fling);
        else { this.raf = 0; this.settle(); }
      };
      if (Math.abs(vel * this.ppu) > 0.05) this.raf = requestAnimationFrame(fling); else this.settle();
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('dblclick', () => { if (!this.locked?.()) this.animateTo(this.def); });
    el.addEventListener('wheel', (e) => {
      if (this.locked?.()) return;
      e.preventDefault();
      this.stopAnim();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      this.emit(clamp(this.visual + d / this.ppu / 3, this.min, this.max));
      clearTimeout(this.wt); this.wt = setTimeout(() => this.settle(), 180);
    }, { passive: false });
    el.addEventListener('keydown', (e) => {
      if (this.locked?.()) return;
      const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!k) return;
      e.preventDefault(); e.stopPropagation();
      this.animateTo(clamp(Math.round((this.value + k * this.step * (e.shiftKey ? 10 : 1)) / this.step) * this.step, this.min, this.max), 140);
    });
  }
}

/* ================= הנגן ================= */
const FX_KEY = 'reel.fx';
const Player = {
  ctx: null, node: null, current: null, loadedId: null, playing: false, loading: false,
  t: 0, dur: 0, loadSeq: 0,
  fx: { speed: 1, semis: 0, mode: 'tape', reverb: 0, brake: false, ...JSON.parse(localStorage.getItem(FX_KEY) || '{}') },
  repeat: 'off', loop: { a: null, b: null },
  live: { speed: 1, pitch: 1 },

  async ensureAudio() {
    if (this.ctx) { if (this.ctx.state !== 'running') await this.ctx.resume().catch(() => {}); return; }
    const ctx = new AudioContext({ latencyHint: 'playback' });
    this.ctx = ctx;
    await ctx.audioWorklet.addModule('/engine.js');
    this.node = new AudioWorkletNode(ctx, 'reel-engine', { numberOfInputs: 0, outputChannelCount: [2] });
    this.dry = ctx.createGain();
    this.wet = ctx.createGain();
    this.conv = ctx.createConvolver();
    this.conv.buffer = this.impulse(3.2, 2.6);
    this.preWet = ctx.createBiquadFilter(); this.preWet.type = 'lowpass'; this.preWet.frequency.value = 6500;
    this.master = ctx.createGain();
    this.node.connect(this.dry).connect(this.master);
    this.node.connect(this.preWet).connect(this.conv).connect(this.wet).connect(this.master);
    // באייפון: מנתבים דרך אלמנט <audio> כדי שהמוזיקה תמשיך כשהמסך נכבה
    let routed = false;
    if (isIOS && ctx.createMediaStreamDestination) {
      try {
        const dest = ctx.createMediaStreamDestination();
        this.master.connect(dest);
        const el = new Audio(); el.srcObject = dest.stream; el.setAttribute('playsinline', '');
        await el.play();
        this.outEl = el; routed = true;
      } catch { routed = false; }
    }
    if (!routed) this.master.connect(ctx.destination);
    this.node.port.onmessage = (e) => this.onEngine(e.data);
    this.applyFx(true);
    this.applyReverb();
    await ctx.resume().catch(() => {});
  },

  impulse(seconds, decay) {
    const ctx = this.ctx, rate = ctx.sampleRate, len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < rate * 0.012 ? i / (rate * 0.012) : 1);
      }
    }
    return buf;
  },

  onEngine(m) {
    if (m.type === 'pos') { this.t = m.t; this.live.speed = m.speed; this.live.pitch = m.pitch; }
    else if (m.type === 'state') { this.setPlaying(m.playing); }
    else if (m.type === 'ended') this.onEnded();
  },

  setPlaying(on) {
    this.playing = on;
    document.body.classList.toggle('is-playing', on);
    document.body.classList.toggle('playing', on);
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
  },

  /* --- אפקטים --- */
  pitchRatio() { return this.fx.mode === 'tape' ? this.fx.speed : Math.pow(2, this.fx.semis / 12); },
  applyFx(immediate = false) {
    localStorage.setItem(FX_KEY, JSON.stringify(this.fx));
    this.node?.port.postMessage({
      type: 'params', speed: this.fx.speed, pitch: this.pitchRatio(),
      glide: this.fx.mode === 'tape' ? 0.22 : 0.09, immediate,
    });
    UI.fx();
  },
  applyReverb() {
    if (!this.ctx) return;
    const r = this.fx.reverb / 100, now = this.ctx.currentTime;
    this.wet.gain.setTargetAtTime(r * 1.1, now, 0.05);
    this.dry.gain.setTargetAtTime(1 - r * 0.45, now, 0.05);
    localStorage.setItem(FX_KEY, JSON.stringify(this.fx));
  },

  /* --- תור --- */
  playQueue(list, i, label) {
    S.queue = [...list]; S.qi = i; S.queueLabel = label || '';
    this.load(S.queue[i], true);
  },
  playNext(t) {
    if (!this.current) return this.playQueue([t], 0, '');
    S.queue.splice(S.qi + 1, 0, t);
    toast('יתנגן הבא בתור');
  },
  next(auto = false) {
    if (!S.queue.length) return;
    if (S.qi < S.queue.length - 1) S.qi++;
    else if (this.repeat === 'all' || !auto) S.qi = 0;
    else return;
    this.load(S.queue[S.qi], true);
  },
  prev() {
    if (this.t > 3 || S.qi <= 0) return this.seek(0);
    S.qi--;
    this.load(S.queue[S.qi], true);
  },
  onEnded() {
    this.setPlaying(false);
    this.next(true);
  },

  async load(t, autoplay) {
    if (!t) return;
    const seq = ++this.loadSeq;
    this.current = t; this.t = 0; this.dur = t.duration;
    this.clearLoop();
    UI.track(t);
    markNow();
    this.setLoading(true);
    try {
      await this.ensureAudio();
      this.node.port.postMessage({ type: 'pause' });
      if (this.loadedId !== t.id) {
        const buf = await trackBytes(t);
        if (seq !== this.loadSeq) return;
        const audio = await this.ctx.decodeAudioData(buf.slice(0));
        if (seq !== this.loadSeq) return;
        const chans = Array.from({ length: Math.min(2, audio.numberOfChannels) }, (_, c) => audio.getChannelData(c).slice());
        this.node.port.postMessage({ type: 'load', channels: chans, length: audio.length }, chans.map((c) => c.buffer));
        this.loadedId = t.id; this.dur = audio.duration;
      } else {
        this.node.port.postMessage({ type: 'seek', t: 0 });
      }
      this.node.port.postMessage({ type: 'repeat', on: this.repeat === 'one' });
      if (autoplay) this.play();
      this.prefetch();
    } catch (e) {
      if (seq === this.loadSeq) toast(`לא הצלחתי לנגן: ${e.message}`, { err: true });
    } finally {
      if (seq === this.loadSeq) this.setLoading(false);
    }
  },
  prefetch() {
    const n = S.queue[S.qi + 1];
    if (n) setTimeout(() => trackBytes(n).catch(() => {}), 1500);
  },
  setLoading(on) { this.loading = on; document.body.classList.toggle('loading', on); },

  async play() {
    if (!this.current) return;
    await this.ensureAudio();
    if (this.outEl?.paused) this.outEl.play().catch(() => {});
    this.node.port.postMessage({ type: 'play', spinUp: this.fx.brake, time: 0.45 });
    this.setPlaying(true);
  },
  pause() {
    this.node?.port.postMessage({ type: 'pause', brake: this.fx.brake, time: 0.9 });
    if (!this.fx.brake) this.setPlaying(false);
    else { document.body.classList.remove('is-playing'); }
  },
  toggle() { if (this.loading) return; this.playing && document.body.classList.contains('is-playing') ? this.pause() : this.play(); },
  seek(sec) {
    this.t = clamp(sec, 0, this.dur);
    this.node?.port.postMessage({ type: 'seek', t: this.t });
  },
  cycleRepeat() {
    this.repeat = { off: 'all', all: 'one', one: 'off' }[this.repeat];
    this.node?.port.postMessage({ type: 'repeat', on: this.repeat === 'one' });
    UI.transport();
    toast({ off: 'בלי חזרה', all: 'חזרה על הרשימה', one: 'חזרה על השיר' }[this.repeat], { ms: 1200 });
  },
  cycleLoop() {
    const L = this.loop;
    if (L.a === null) { L.a = this.t; }
    else if (L.b === null) {
      if (this.t <= L.a + 0.2) { this.clearLoop(); return; }
      L.b = this.t;
      this.node?.port.postMessage({ type: 'loop', a: L.a, b: L.b });
      this.seek(L.a);
    } else this.clearLoop();
    UI.transport();
  },
  clearLoop() {
    this.loop = { a: null, b: null };
    this.node?.port.postMessage({ type: 'loop', a: null, b: null });
    UI.transport();
  },
};

/* ================= ממשק הנגן ================= */
const UI = {
  init() {
    $('#miniOpen').onclick = () => this.open(true);
    $('#deckClose').onclick = () => this.open(false);
    $('#miniPlay').onclick = $('#btnPlay').onclick = () => Player.toggle();
    $('#miniNext').onclick = $('#btnNext').onclick = () => Player.next();
    $('#miniPrev').onclick = $('#btnPrev').onclick = () => Player.prev();
    $('#btnRepeat').onclick = () => Player.cycleRepeat();
    $('#btnLoop').onclick = () => Player.cycleLoop();
    $('#deckMenu').onclick = () => {
      const t = Player.current;
      if (!t) return;
      if (S.share) { if (S.share.data.allowDownload) menu([{ icon: 'down', label: 'הורדה', run: () => download(t) }]); return; }
      trackMenu(t, 'deck', S.qi);
    };

    // החלקה למטה סוגרת את הדק
    let y0 = null;
    $('.deck-head').addEventListener('pointerdown', (e) => { y0 = e.clientY; });
    window.addEventListener('pointerup', (e) => { if (y0 !== null && e.clientY - y0 > 60) this.open(false); y0 = null; });

    // מצב
    $$('#modeSeg button').forEach((b) => b.onclick = () => {
      const fx = Player.fx;
      if (b.dataset.mode === fx.mode) return;
      if (b.dataset.mode === 'free') fx.semis = +(12 * Math.log2(fx.speed)).toFixed(2); // לא משנים את מה שנשמע
      fx.mode = b.dataset.mode;
      Player.applyFx();
      this.speedR.set(fx.speed);
    });
    $('#btnReset').onclick = () => { this.speedR.animateTo(1); if (Player.fx.mode === 'free') this.pitchR.animateTo(0); };

    // סרגלים
    this.speedR = new Ruler($('#speedRuler'), {
      min: 0.25, max: 2, value: Player.fx.speed, def: 1, ppu: 420, minor: 0.01, mid: 0.05, major: 0.1,
      step: 0.01, detents: [1, 0.5, 0.75, 1.25, 1.5], snap: 0.012, tick: (t) => t.toFixed(1),
      onChange: (v) => { Player.fx.speed = +v.toFixed(4); Player.applyFx(); },
    });
    this.pitchR = new Ruler($('#pitchRuler'), {
      min: -12, max: 12, value: Player.fx.semis, def: 0, ppu: 26, minor: 0.25, mid: 1, major: 2,
      step: 0.1, detents: Array.from({ length: 25 }, (_, i) => i - 12), snap: 0.14, tick: (t) => (t > 0 ? `+${t}` : `${t}`),
      onChange: (v) => {
        if (Player.fx.mode === 'tape') { Player.fx.speed = clamp(Math.pow(2, v / 12), 0.25, 2); this.speedR.set(Player.fx.speed); }
        else Player.fx.semis = +v.toFixed(3);
        Player.applyFx();
      },
    });
    $('#speedChips').innerHTML = [0.5, 0.75, 0.85, 1, 1.15, 1.25, 1.5].map((v) => `<button class="chip" data-v="${v}">${v}×</button>`).join('');
    $('#speedChips').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) this.speedR.animateTo(+b.dataset.v, 380); };

    $('#reverb').value = Player.fx.reverb;
    $('#reverb').oninput = (e) => { Player.fx.reverb = +e.target.value; $('#reverbOut').textContent = `${e.target.value}%`; Player.applyReverb(); };
    $('#reverbOut').textContent = `${Player.fx.reverb}%`;
    $('#brake').checked = Player.fx.brake;
    $('#brake').onchange = (e) => { Player.fx.brake = e.target.checked; Player.applyFx(); };

    this.bindScrub();
    document.fonts?.ready.then(() => { this.speedR.draw(); this.pitchR.draw(); });
    this.fx();
    this.transport();
    requestAnimationFrame((t) => this.frame(t));

    // מקלדת
    document.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea, .ruler') || $('.modal')) return;
      if (e.code === 'Space') { e.preventDefault(); Player.toggle(); }
      else if (e.key === 'ArrowRight') Player.seek(Player.t + 5);
      else if (e.key === 'ArrowLeft') Player.seek(Player.t - 5);
      else if (e.key === ']') this.speedR.animateTo(clamp(Player.fx.speed + 0.05, 0.25, 2), 150);
      else if (e.key === '[') this.speedR.animateTo(clamp(Player.fx.speed - 0.05, 0.25, 2), 150);
      else if (e.key === 'Escape') this.open(false);
    });

    if ('mediaSession' in navigator) {
      const ms = navigator.mediaSession;
      const set = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
      set('play', () => Player.play()); set('pause', () => Player.pause());
      set('nexttrack', () => Player.next()); set('previoustrack', () => Player.prev());
      set('seekto', (d) => Player.seek(d.seekTime));
      set('seekbackward', () => Player.seek(Player.t - 10)); set('seekforward', () => Player.seek(Player.t + 10));
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Player.playing) Player.ctx?.resume(); });
  },

  open(on) {
    $('#deck').classList.toggle('open', on);
    $('#deck').setAttribute('aria-hidden', String(!on));
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) { this.sizeWave(); this.speedR.resize(); this.pitchR.resize(); }
  },

  track(t) {
    $('#mini').hidden = false;
    $('#miniTitle').textContent = t.title;
    $('#miniSub').textContent = t.artist || S.queueLabel || '';
    $('#miniArt').setAttribute('style', artStyle(t.id));
    $('#deckTitle').textContent = t.title;
    $('#deckArtist').textContent = t.artist || '';
    $('#deckFrom').textContent = S.queueLabel ? `מתנגן מתוך: ${S.queueLabel}` : '';
    document.title = `${t.title} · 808AM`;
    this.peaks = t.peaks || [];
    this.drawWave(0);
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title, artist: t.artist || '', album: S.queueLabel || '808AM',
        artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
      });
    }
  },

  fx() {
    const fx = Player.fx;
    const st = fx.mode === 'tape' ? 12 * Math.log2(fx.speed) : fx.semis;
    $('#speedOut').textContent = `${fx.speed.toFixed(2)}×`;
    const pct = Math.round((fx.speed - 1) * 100);
    $('#bpmOut').textContent = pct ? `${pct > 0 ? '+' : ''}${pct}%` : '';
    $('#pitchOut').textContent = `${st > 0.005 ? '+' : ''}${(Math.abs(st) < 0.005 ? 0 : st).toFixed(st % 1 && Math.abs(st % 1) > 0.01 ? 2 : 0)}`;
    $('#pitchSub').textContent = fx.mode === 'tape' ? 'חצאי טונים · צמוד למהירות' : 'חצאי טונים';
    this.pitchR.set(clamp(st, -12, 12), { visual: st });
    $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === fx.mode));
    $$('#speedChips .chip').forEach((c) => c.classList.toggle('on', Math.abs(+c.dataset.v - fx.speed) < 0.001));
    const changed = Math.abs(fx.speed - 1) > 0.001 || (fx.mode === 'free' && Math.abs(fx.semis) > 0.001);
    $('#miniRate').textContent = changed ? `${fx.speed.toFixed(2)}×${fx.mode === 'free' && Math.abs(fx.semis) > 0.001 ? ` ${fx.semis > 0 ? '+' : ''}${(+fx.semis.toFixed(1))}` : ''}` : '';
  },

  transport() {
    const r = $('#btnRepeat');
    r.classList.toggle('on', Player.repeat !== 'off');
    r.classList.toggle('one', Player.repeat === 'one');
    const L = Player.loop;
    $('#btnLoop').classList.toggle('on', L.a !== null);
    $('#abLabel').textContent = L.a === null ? 'A–B' : L.b === null ? 'A…' : 'A–B';
    $('#btnLoop').title = L.a === null ? 'סמנו התחלת לולאה' : L.b === null ? 'סמנו סוף לולאה' : 'ביטול לולאה';
    const band = $('#loopBand');
    if (L.a !== null && Player.dur) {
      const a = L.a / Player.dur, b = (L.b ?? L.a) / Player.dur;
      band.hidden = false; band.style.left = `${a * 100}%`; band.style.width = `${Math.max(0.3, (b - a) * 100)}%`;
    } else band.hidden = true;
  },

  /* --- גל קול --- */
  sizeWave() {
    const c = $('#wave'), r = c.getBoundingClientRect(), d = devicePixelRatio || 1;
    if (!r.width) return;
    c.width = r.width * d; c.height = r.height * d;
    this.wctx = c.getContext('2d'); this.wctx.setTransform(d, 0, 0, d, 0, 0);
    this.ww = r.width; this.wh = r.height;
  },
  drawWave(p) {
    const ctx = this.wctx;
    if (!ctx) return;
    const w = this.ww, h = this.wh, peaks = this.peaks?.length ? this.peaks : new Array(120).fill(30);
    ctx.clearRect(0, 0, w, h);
    const bw = 3, gap = 2, n = Math.floor(w / (bw + gap));
    for (let i = 0; i < n; i++) {
      const v = peaks[Math.floor((i / n) * peaks.length)] / 100;
      const bh = Math.max(2, v * (h - 6));
      const x = i * (bw + gap);
      const played = x / w < p;
      ctx.fillStyle = played ? '#e0a56b' : 'rgba(157,184,220,.25)';
      ctx.shadowBlur = played ? 9 : 0; ctx.shadowColor = 'rgba(236,184,128,.85)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, (h - bh) / 2, bw, bh, 1.5) : ctx.rect(x, (h - bh) / 2, bw, bh);
      ctx.fill();
    }
  },
  bindScrub() {
    const el = $('#scrub');
    let dragging = false;
    const at = (e) => { const r = $('#wave').getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
    el.addEventListener('pointerdown', (e) => { if (!Player.current) return; dragging = true; el.setPointerCapture(e.pointerId); this.scrubP = at(e); });
    el.addEventListener('pointermove', (e) => { if (dragging) this.scrubP = at(e); });
    const end = (e) => { if (!dragging) return; dragging = false; Player.seek(at(e) * Player.dur); this.scrubP = null; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', () => { dragging = false; this.scrubP = null; });
    window.addEventListener('resize', () => this.sizeWave());
  },

  /* --- לולאת אנימציה: סלילים, זמן, גל --- */
  angle: 0, lastT: 0, msTick: 0,
  frame(now) {
    const dt = Math.min(0.1, (now - (this.lastT || now)) / 1000);
    this.lastT = now;
    const dur = Player.dur || 1;
    const t = this.scrubP != null ? this.scrubP * dur : Player.t;
    const p = clamp(t / dur, 0, 1);

    $('#miniBar').style.width = `${p * 100}%`;
    if ($('#deck').classList.contains('open')) {
      this.drawWave(p);
      $('#tNow').textContent = fmt(t);
      $('#tLeft').textContent = `-${fmt(dur - t)}`;
      // סלילים: הקלטת עוברת משמאל לימין
      const rMin = 19, rMax = 50, A = rMax * rMax - rMin * rMin;
      const rL = Math.sqrt(rMin * rMin + (1 - p) * A), rR = Math.sqrt(rMin * rMin + p * A);
      $('#spoolL').setAttribute('r', rL.toFixed(1));
      $('#spoolR').setAttribute('r', rR.toFixed(1));
      // הסרט יוצא מהסליל השמאלי, עובר מתחת לחלון ונכנס לסליל הימני
      $('#tapePath').setAttribute('d', `M${(110 - rL * 0.72).toFixed(1)} ${(74 + rL * 0.69).toFixed(1)} L50 133 L310 133 L${(250 + rR * 0.72).toFixed(1)} ${(74 + rR * 0.69).toFixed(1)}`);
      const moving = Player.playing ? Player.live.speed : 0;
      this.angle = (this.angle + moving * dt * 140) % 360;
      $('#hubL').setAttribute('transform', `translate(110 74) rotate(${(this.angle * (rMax / rL) * 0.5).toFixed(1)})`);
      $('#hubR').setAttribute('transform', `translate(250 74) rotate(${(this.angle * (rMax / rR) * 0.5).toFixed(1)})`);
    }
    if ('mediaSession' in navigator && Player.current && now - this.msTick > 1000 && Player.dur) {
      this.msTick = now;
      try { navigator.mediaSession.setPositionState({ duration: Player.dur, position: clamp(t, 0, Player.dur), playbackRate: Math.max(0.1, Player.fx.speed) }); } catch {}
    }
    requestAnimationFrame((x) => this.frame(x));
  },
};

function markNow() {
  const id = Player.current?.id;
  $$('.row').forEach((r) => r.classList.toggle('now', r.dataset.tid === id));
}

/* ================= הפעלה ================= */
async function boot() {
  const m = location.pathname.match(/^\/s\/([A-Za-z0-9_-]+)/);
  if (m) {
    S.share = { token: m[1], data: null, access: localStorage.getItem(`reel.share.${m[1]}`) || '' };
    await loadShare();
    document.title = S.share.data.name ? `${S.share.data.name} · 808AM` : '808AM';
    return render();
  }
  if (S.key) {
    try {
      S.lib = await (await api('library')).json();
      S.owner = true;
    } catch (e) {
      if (e.status === 401) { localStorage.removeItem('reel.key'); S.key = ''; }
      else { $('#view').innerHTML = emptyState('אין חיבור לשרת', e.message, null); return; }
    }
  }
  render();
}

UI.init();
boot();

if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

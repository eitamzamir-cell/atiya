/**
 * סליל — מנוע ההשמעה (AudioWorklet).
 *
 * מהירות וטון נפרדים לגמרי:
 *   speed — כמה מהר מתקדמים בשיר (0.25–2).
 *   pitch — יחס הטון (2^(חצאי טונים/12)).
 *
 * השיטה: WSOLA עם דגימה מחדש בתוך כל גרעין.
 *   כל "גרעין" (2048 דגימות, חלון האן, חפיפה 75%) נקרא מהשיר בקצב pitch,
 *   ומיקום הגרעין הבא מתקדם ב-speed. כדי שהגרעינים יתחברו בלי "גמגום",
 *   מחפשים סביב המיקום הנומינלי את ההיסט שהכי דומה להמשך הטבעי של הגרעין הקודם.
 *   כש-pitch == speed (מצב טייפ) אין חיפוש בכלל — זו דגימה מחדש נקייה, כמו סליל אמיתי.
 *
 * הודעות נכנסות: load, play, pause, seek, params, loop, unload
 * הודעות יוצאות: pos, ended, state
 */

const N = 2048;          // גודל גרעין
const H = N / 4;         // קפיצה בין גרעינים
const L = 1024;          // אורך ההשוואה בחיפוש
const SEARCH = 480;      // טווח החיפוש (±דגימות)
const COARSE = 4;        // צעד החיפוש הגס
const BLOCK = 128;

const WIN = new Float32Array(N);
for (let i = 0; i < N; i++) WIN[i] = 0.25 - 0.25 * Math.cos((2 * Math.PI * i) / N); // האן/2 — סכום החפיפות = 1

class ReelEngine extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ch = null;        // ערוצי השיר (Float32Array[])
    this.mono = null;      // מיקס מונו לחיפוש
    this.len = 0;
    this.playing = false;

    this.pos = 0;          // מיקום הגרעין הבא (דגימות מקור)
    this.heard = 0;        // מה שנשמע עכשיו (לתצוגה)
    this.prevStart = -1;   // תחילת הגרעין הקודם בפועל
    this.prevRate = 1;

    this.tSpeed = 1; this.tPitch = 1;   // יעד
    this.speed = 1; this.pitch = 1;     // נוכחי (מוחלק)
    this.glide = 0.12;                   // שניות להחלקה
    this.brake = 1; this.brakeTarget = 1; this.brakeTime = 0.7; // עצירת/הנעת טייפ

    this.gain = 0; this.gainTarget = 0;  // פייד קצר נגד קליקים

    this.loopA = -1; this.loopB = -1;
    this.repeat = false;

    this.out = [new Float32Array(N + BLOCK + H), new Float32Array(N + BLOCK + H)];
    this.ready = 0;
    this.lastPost = 0;
    this.endedSent = false;

    this.port.onmessage = (e) => this.onMessage(e.data);
  }

  onMessage(m) {
    switch (m.type) {
      case 'load': {
        this.ch = m.channels;
        this.len = m.length;
        const c0 = this.ch[0], c1 = this.ch[1] || this.ch[0];
        this.mono = new Float32Array(this.len);
        for (let i = 0; i < this.len; i++) this.mono[i] = (c0[i] + c1[i]) * 0.5;
        this.reset(m.start ? m.start * sampleRate : 0);
        this.endedSent = false;
        break;
      }
      case 'unload':
        this.ch = null; this.mono = null; this.len = 0; this.playing = false;
        break;
      case 'play':
        if (!this.ch) return;
        if (this.heard >= this.len - 1) this.reset(0);
        this.playing = true;
        this.stopping = false; this.braking = false;
        this.gainTarget = 1;
        this.endedSent = false;
        if (m.spinUp) { this.brake = 0.02; this.brakeTarget = 1; this.brakeTime = m.time || 0.5; }
        else { this.brake = 1; this.brakeTarget = 1; }
        this.postState();
        break;
      case 'pause':
        if (m.brake) { this.brakeTarget = 0; this.brakeTime = m.time || 0.8; this.braking = true; }
        else { this.gainTarget = 0; this.stopping = true; }
        break;
      case 'seek':
        this.reset(Math.max(0, Math.min(this.len - 1, m.t * sampleRate)));
        this.endedSent = false;
        break;
      case 'params':
        if (m.speed !== undefined) this.tSpeed = Math.max(0.1, Math.min(4, m.speed));
        if (m.pitch !== undefined) this.tPitch = Math.max(0.1, Math.min(4, m.pitch));
        if (m.glide !== undefined) this.glide = Math.max(0, m.glide);
        if (m.immediate) { this.speed = this.tSpeed; this.pitch = this.tPitch; }
        break;
      case 'loop':
        if (m.a == null || m.b == null || m.b <= m.a) { this.loopA = this.loopB = -1; }
        else { this.loopA = m.a * sampleRate; this.loopB = m.b * sampleRate; }
        break;
      case 'repeat':
        this.repeat = !!m.on;
        break;
    }
  }

  reset(pos) {
    this.pos = pos;
    this.heard = pos;
    this.prevStart = -1;
    this.ready = 0;
    this.out[0].fill(0); this.out[1].fill(0);
    if (this.playing) this.gain = 0; // פייד-אין אחרי קפיצה
  }

  postState() {
    this.port.postMessage({ type: 'state', playing: this.playing });
  }

  /** קריאה עם אינטרפולציה קובית (הרמיט) */
  static read(x, p) {
    const i = Math.floor(p);
    const f = p - i;
    const n = x.length;
    if (i < 1 || i + 2 >= n) {
      if (i < 0 || i >= n) return 0;
      const a = x[i], b = i + 1 < n ? x[i + 1] : 0;
      return a + (b - a) * f;
    }
    const y0 = x[i - 1], y1 = x[i], y2 = x[i + 1], y3 = x[i + 2];
    const c1 = 0.5 * (y2 - y0);
    const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
    const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
    return ((c3 * f + c2) * f + c1) * f + y1;
  }

  /** מוצא היסט ליד nominal שהכי ממשיך את הגרעין הקודם */
  bestOffset(nominal, rate) {
    const m = this.mono, n = this.len;
    const target = this.prevStart + H * this.prevRate; // ההמשך הטבעי של הגרעין הקודם
    const STEP = 4; // דילול בתוך ההשוואה
    const pts = L / STEP;
    // מכינים את קטע היעד פעם אחת
    const ref = this._ref || (this._ref = new Float32Array(pts));
    for (let k = 0; k < pts; k++) {
      const p = Math.round(target + k * STEP * this.prevRate);
      ref[k] = p >= 0 && p < n ? m[p] : 0;
    }
    const score = (d) => {
      const base = nominal + d;
      let xy = 0, yy = 1e-9;
      for (let k = 0; k < pts; k++) {
        const p = Math.round(base + k * STEP * rate);
        const y = p >= 0 && p < n ? m[p] : 0;
        xy += ref[k] * y;
        yy += y * y;
      }
      return xy / Math.sqrt(yy);
    };
    let best = 0, bestS = -Infinity;
    for (let d = -SEARCH; d <= SEARCH; d += COARSE) {
      const s = score(d);
      if (s > bestS) { bestS = s; best = d; }
    }
    const c = best;
    for (let d = c - COARSE + 1; d < c + COARSE; d++) {
      if (d === c) continue;
      const s = score(d);
      if (s > bestS) { bestS = s; best = d; }
    }
    return best;
  }

  /** מסנתז גרעין אחד לתוך מאגר הפלט */
  grain() {
    // החלקת פרמטרים פעם בגרעין
    const k = this.glide > 0 ? 1 - Math.exp(-H / (this.glide * sampleRate)) : 1;
    this.speed += (this.tSpeed - this.speed) * k;
    this.pitch += (this.tPitch - this.pitch) * k;
    const bk = 1 - Math.exp(-H / (Math.max(0.01, this.brakeTime) * sampleRate * 0.35));
    this.brake += (this.brakeTarget - this.brake) * bk;

    const speed = this.speed * this.brake;
    const rate = this.pitch * this.brake; // בעצירת טייפ גם הטון יורד — כמו סליל אמיתי

    // טייפ: אם הטון והמהירות שווים, אין צורך לחפש — רצף נקי
    const linked = Math.abs(rate / speed - 1) < 0.002;
    let start = this.pos;
    if (!linked && this.prevStart >= 0) {
      start = this.pos + this.bestOffset(this.pos, rate);
    }

    const off = this.ready;
    const ch = this.ch, nc = ch.length;
    const o0 = this.out[0], o1 = this.out[1];
    const read = ReelEngine.read;
    const c0 = ch[0], c1 = nc > 1 ? ch[1] : ch[0];
    for (let i = 0; i < N; i++) {
      const p = start + i * rate;
      const w = WIN[i];
      o0[off + i] += read(c0, p) * w;
      o1[off + i] += read(c1, p) * w;
    }
    this.prevStart = start;
    this.prevRate = rate;
    this.pos += speed * H;
    this.ready += H;

    // לולאה A–B
    if (this.loopB > 0 && this.pos >= this.loopB) {
      const span = this.loopB - this.loopA;
      this.pos -= span;
      this.heard -= span;
      this.prevStart -= span; // ממשיך את החיבור הרציף לתחילת הלולאה
    }
    return speed;
  }

  process(_inputs, outputs) {
    const out = outputs[0];
    const L0 = out[0], R0 = out[1] || out[0];
    if (!this.ch || (!this.playing && this.gain <= 0.0001)) {
      L0.fill(0); if (R0 !== L0) R0.fill(0);
      return true;
    }

    let lastSpeed = this.speed * this.brake;
    while (this.ready < BLOCK) lastSpeed = this.grain();

    const o0 = this.out[0], o1 = this.out[1];
    const gStep = 1 / 256;
    for (let i = 0; i < BLOCK; i++) {
      if (this.gain < this.gainTarget) this.gain = Math.min(this.gainTarget, this.gain + gStep);
      else if (this.gain > this.gainTarget) this.gain = Math.max(this.gainTarget, this.gain - gStep);
      L0[i] = o0[i] * this.gain;
      if (R0 !== L0) R0[i] = o1[i] * this.gain;
    }
    // מזיזים את המאגר
    const total = o0.length;
    o0.copyWithin(0, BLOCK); o1.copyWithin(0, BLOCK);
    o0.fill(0, total - BLOCK); o1.fill(0, total - BLOCK);
    this.ready -= BLOCK;
    this.heard += lastSpeed * BLOCK;

    // עצירה רכה
    if (this.stopping && this.gain <= 0) {
      this.stopping = false; this.playing = false; this.postState();
    }
    if (this.braking && this.brake < 0.03) {
      this.braking = false; this.playing = false; this.gain = 0; this.gainTarget = 0;
      this.brake = 1; this.brakeTarget = 1;
      this.postState();
    }

    // סוף השיר
    if (this.heard >= this.len && !this.endedSent) {
      if (this.repeat) {
        this.reset(0);
      } else {
        this.endedSent = true;
        this.playing = false;
        this.gain = 0;
        this.port.postMessage({ type: 'ended' });
        this.postState();
      }
    }

    if (currentTime - this.lastPost > 0.05) {
      this.lastPost = currentTime;
      this.port.postMessage({
        type: 'pos',
        t: Math.max(0, Math.min(this.len, this.heard)) / sampleRate,
        speed: this.speed * this.brake,
        pitch: this.pitch * this.brake,
      });
    }
    return true;
  }
}

registerProcessor('reel-engine', ReelEngine);

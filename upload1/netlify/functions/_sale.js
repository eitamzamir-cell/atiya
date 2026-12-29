/**
 * עטיה — מנוע הסייל.
 *
 * כל החישוב נעשה כאן, בשרת. הדפדפן מציג מחירים — הוא לא קובע אותם.
 * מי שישנה את ה-% בקוד הדף יראה מספר אחר על המסך, אבל ישלם את המחיר האמיתי.
 *
 * ── לעריכה: הקובץ sale.json שלידי ──
 *   active       true/false — מתג ראשי. false מכבה את הסייל לגמרי.
 *   startsAt     מתי מתחיל. לפני התאריך הזה האתר נראה רגיל לחלוטין.
 *   percent      ההנחה שכל מבקרת מקבלת אוטומטית.
 *   codePercent  ההנחה עם קוד משפיענית. מחליפה את percent, לא מצטברת.
 *   endsAt       מתי נגמר. אחרי התאריך הזה הסייל כבוי גם אם active=true.
 *   exclude      מזהי פריטים שלא נכנסים לסייל (למשל ["naomi","avigail"]).
 *   codes        { "קוד": "שם המשפיענית" } — השם נרשם במכירה כדי לדעת מי הביאה.
 */
let CFG = null;
try { CFG = require('./sale.json'); } catch (e) { CFG = null; }

const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** מצב הסייל ברגע זה. בודק גם את תאריך ההתחלה וגם את תאריך הסיום. */
function saleState(now) {
  const t = now instanceof Date ? now : new Date();
  if (!CFG || CFG.active !== true) return { active: false, percent: 0, codePercent: 0, endsAt: null };

  const percent     = Math.max(0, Math.min(90, num(CFG.percent, 0)));
  const codePercent = Math.max(0, Math.min(90, num(CFG.codePercent, percent)));

  // עוד לא התחיל — האתר נראה רגיל לגמרי, וגם קוד משפיענית לא יעבוד
  let startsAt = null;
  if (CFG.startsAt) {
    const d = new Date(CFG.startsAt);
    if (!isNaN(d)) {
      startsAt = d.toISOString();
      if (t.getTime() < d.getTime()) {
        return { active: false, percent: 0, codePercent: 0, endsAt: null, startsAt, pending: true };
      }
    }
  }

  let endsAt = null;
  if (CFG.endsAt) {
    const d = new Date(CFG.endsAt);
    if (!isNaN(d)) {
      endsAt = d.toISOString();
      if (d.getTime() <= t.getTime()) {
        return { active: false, percent: 0, codePercent: 0, endsAt, startsAt, expired: true };
      }
    }
  }
  if (percent <= 0 && codePercent <= 0) return { active: false, percent: 0, codePercent: 0, endsAt, startsAt };
  return { active: true, percent, codePercent, endsAt, startsAt };
}

const normalize = c => String(c == null ? '' : c).trim().toUpperCase().slice(0, 24);

/** בודק קוד. מחזיר את ההנחה בפועל ואת שם המשפיענית אם הקוד תקף. */
function resolveCode(raw, now) {
  const st = saleState(now);
  const code = normalize(raw);
  if (!st.active) return { percent: 0, code: '', influencer: '', valid: false, state: st };
  if (!code)      return { percent: st.percent, code: '', influencer: '', valid: false, state: st };

  const table = (CFG && CFG.codes) || {};
  let hit = null;
  for (const k of Object.keys(table)) if (normalize(k) === code) { hit = k; break; }
  if (!hit) return { percent: st.percent, code: '', influencer: '', valid: false, unknown: true, state: st };

  return { percent: st.codePercent, code, influencer: String(table[hit] || '').slice(0, 40),
           valid: true, state: st };
}

const excluded = id => Array.isArray(CFG && CFG.exclude) && CFG.exclude.indexOf(id) > -1;

/** המחיר ליחידה אחרי הנחה — מעוגל לשקל שלם, כדי שמה שרואים הוא מה שמשלמים. */
function unitPrice(id, listPrice, percent) {
  const p = Number(listPrice) || 0;
  if (!percent || percent <= 0 || excluded(id)) return p;
  return Math.max(0, Math.round(p * (100 - percent) / 100));
}

module.exports = { saleState, resolveCode, unitPrice, excluded };

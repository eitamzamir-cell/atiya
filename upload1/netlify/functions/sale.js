/**
 * עטיה — מצב הסייל עבור הדפדפן.
 *
 * GET           → { active, percent, codePercent, endsAt }   (בלי רשימת הקודים!)
 * POST {code}   → { valid, percent }                          בדיקת קוד
 *
 * רשימת הקודים לא יוצאת מהשרת לעולם. הדפדפן יכול רק לשאול
 * "האם הקוד הזה תקף", והתשובה הקובעת ניתנת שוב ב-create-payment.
 */
const { saleState, resolveCode } = require('./_sale');
let CFG = null; try { CFG = require('./sale.json'); } catch (e) {}
const teaserPct = () => Math.max(0, Math.min(90, Number((CFG && CFG.percent) || 0)));

const json = (code, body) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  const st = saleState();

  if (event.httpMethod === 'GET') {
    return json(200, { active: st.active, percent: st.percent,
                       codePercent: st.codePercent, endsAt: st.endsAt,
                       // לפני תחילת הסייל: הדפדפן מציג באנר "בקרוב" עם ספירה להתחלה
                       pending: !!st.pending, startsAt: st.startsAt || null,
                       soonPercent: st.pending ? teaserPct() : 0 });
  }

  if (event.httpMethod === 'POST') {
    let b = {};
    try { b = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'bad_json' }); }
    const r = resolveCode(b.code);
    return json(200, { valid: r.valid, percent: r.percent, base: st.percent, active: st.active });
  }

  return json(405, { error: 'method_not_allowed' });
};

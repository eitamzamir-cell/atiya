/**
 * עטיה — יצירת דף תשלום מאובטח ב-Hyp.
 *
 * הפונקציה רצה בשרת של נטליפיי, לא בדפדפן, ולכן מפתחות ה-API
 * לעולם לא נחשפים למבקרות באתר.
 *
 * ── מה צריך להגדיר (Netlify → Site configuration → Environment variables) ──
 *   HYP_MASOF   מספר המסוף שקיבלתם מ-Hyp
 *   HYP_KEY     מפתח ה-API
 *   HYP_PASSP   סיסמת ה-API
 * כל עוד השלושה לא מוגדרים, הפונקציה מחזירה configured:false
 * והאתר ממשיך לעבוד בדיוק כמו היום — הזמנה במייל וקישור תשלום ידני.
 */
const HYP_ENDPOINT = 'https://pay.hyp.co.il/p/';
const { catalog, reserve, release, recordSale } = require('./_stock');
const { resolveCode, unitPrice } = require('./_sale');

const json = (code, body) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const { HYP_MASOF, HYP_KEY, HYP_PASSP } = process.env;
  if (!HYP_MASOF || !HYP_KEY || !HYP_PASSP) {
    return json(200, { configured: false, reason: 'missing HYP_MASOF / HYP_KEY / HYP_PASSP' });
  }


  let order;
  try { order = JSON.parse(event.body || '{}'); }
  catch { return json(400, { error: 'bad json' }); }

  // ── הסכום נחשב כאן, מהקטלוג של השרת. מה שהדפדפן שלח כמחיר לא נלקח בחשבון כלל.
  const items = Array.isArray(order.items) ? order.items : [];
  if (!items.length) return json(400, { error: 'empty cart' });

  // ── הסייל נקבע כאן. מה שהדפדפן שלח כאחוז הנחה לא נלקח בחשבון — רק הקוד עצמו.
  const deal = resolveCode(order.code);
  const pct  = deal.percent;

  const clean = [];
  let subtotal = 0;      // אחרי הנחה — זה הסכום שייגבה
  let listTotal = 0;     // לפני הנחה — לתצוגה ולדיווח
  for (const it of items) {
    const p = catalog[it && it.id];
    const qty = Math.floor(Number(it && it.qty));
    if (!p || p.price == null) return json(400, { error: 'unknown item: ' + (it && it.id) });
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) return json(400, { error: 'bad qty' });
    const unit = unitPrice(it.id, p.price, pct);
    subtotal  += unit * qty;
    listTotal += p.price * qty;
    clean.push({ id: it.id, qty, unit });
  }
  const discount = listTotal - subtotal;

  // ── משלוח: אותם כללים כמו בעמוד
  const SHIPPING_FEE = 30;
  const FREE_OVER    = 300;
  const pickup   = order.delivery === 'pickup';          // איסוף עצמי — בלי דמי משלוח
  const POINTS   = ['סנסנה', 'תקוע'];                    // רשימה סגורה — לא סומכים על הדפדפן
  const point    = pickup && POINTS.indexOf(order.pickupPoint) > -1 ? order.pickupPoint : '';
  // סף המשלוח החינם נמדד על הסכום שבאמת משולם, אחרי ההנחה
  const shipping = pickup ? 0 : (subtotal >= FREE_OVER ? 0 : SHIPPING_FEE);
  const amount   = subtotal + shipping;
  if (amount <= 0 || amount > 100000) return json(400, { error: 'invalid amount' });

  // ── מלאי: שריון לפני שליחה לתשלום, כדי ששתי לקוחות לא יקנו את אותו פריט יחיד
  const held = await reserve(clean.map(c => ({ id: c.id, qty: c.qty })));
  if (!held.ok) {
    return json(409, {
      error: 'out_of_stock',
      unavailable: held.unavailable,
      message: held.unavailable.map(u =>
        u.left === 0 ? `${u.name} אזל מהמלאי` : `${u.name} — נותרו ${u.left} בלבד`).join(', '),
    });
  }

  const origin = `https://${event.headers.host}`;
  const params = {
    action:      'APISign',
    What:        'SIGN',
    Sign:        'True',
    Masof:       HYP_MASOF,
    KEY:         HYP_KEY,
    PassP:       HYP_PASSP,
    Amount:      amount.toFixed(2),
    Coin:        '1',                    // 1 = ILS
    Info:        ((pickup ? '[איסוף ' + (point || '?') + '] ' : '') + (order.info || 'הזמנה מאתר עטיה')).slice(0, 80),
    Order:       (order.orderId || '').slice(0, 40),
    ClientName:  (order.firstName || '').slice(0, 40),
    ClientLName: (order.lastName || '').slice(0, 40),
    email:       (order.email || '').slice(0, 80),
    cell:        (order.phone || '').replace(/\D/g, '').slice(0, 15),
    city:        (order.city || '').slice(0, 40),
    street:      (order.address || '').slice(0, 60),
    Tash:        '1',
    UTF8:        'True',
    UTF8out:     'True',
    PageLang:    'HEB',
    sendemail:   'True',
    MoreData:    'True',
    tmp:         '1',
    UrlBuyer:    `${origin}/thanks.html`,
    ErrorUrl:    `${origin}/payment-error.html`,
  };

  const qs = Object.entries(params)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  try {
    const res = await fetch(`${HYP_ENDPOINT}?${qs}`, { method: 'GET' });
    const text = (await res.text()).trim();

    if (!res.ok) {
      await release(clean.map(c => ({ id: c.id, qty: c.qty })));
      return json(502, { error: 'hyp http ' + res.status, detail: text.slice(0, 300) });
    }
    if (!/signature=/.test(text)) {
      await release(clean.map(c => ({ id: c.id, qty: c.qty })));
      return json(502, { error: 'no signature in response', detail: text.slice(0, 300) });
    }

    // התשובה החתומה מוחזרת כמחרוזת query — מצרפים אותה לכתובת דף התשלום
    const signed = text.replace(/^[?&]/, '');
    const payUrl = `${HYP_ENDPOINT}?${signed.replace(/action=APISign/, 'action=pay')}`;

    /* נרשם ברגע המעבר לתשלום — ראה ההערה ב-_stock.js */
    await recordSale({
      orderId:  order.orderId || '',
      at:       new Date().toISOString(),
      // price = המחיר שנגבה בפועל, כדי שדוחות ההכנסה יהיו נכונים
      items:    clean.map(c => ({ id: c.id, name: catalog[c.id].name,
                                  qty: c.qty, price: c.unit, list: catalog[c.id].price })),
      subtotal, shipping, total: amount,
      listTotal, discount, discountPct: pct,
      code: deal.code || '', influencer: deal.influencer || '',
      delivery: pickup ? ('איסוף עצמי · ' + (point || 'לא צוין')) : 'משלוח',
      customer: [order.firstName, order.lastName].filter(Boolean).join(' ').slice(0, 40),
    });

    return json(200, { configured: true, url: payUrl, amount, subtotal, shipping,
                       listTotal, discount, discountPct: pct,
                       codeValid: deal.valid, code: deal.code || '' });
  } catch (e) {
    await release(clean.map(c => ({ id: c.id, qty: c.qty })));
    return json(502, { error: 'hyp request failed', detail: String(e).slice(0, 200) });
  }
};

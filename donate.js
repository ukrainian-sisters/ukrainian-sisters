/* Донати через LiqPay. Підпис створює /api/liqpay; якщо він недоступний, відкриваємо загальну сторінку LiqPay. */
// false: відкривати звичайну сторінку LiqPay. Увімкніть true, коли LiqPay розблокує магазин (помилка shop_blocked, 22.12.2026).
var LIQPAY_SIGNED = false;

function startDonation(amount, description) {
  var en = document.documentElement.lang === 'en';
  var fallback = 'https://www.liqpay.ua/' + (en ? 'en' : 'uk') + '/checkout/i31849357741';
  if (!LIQPAY_SIGNED) { location.href = fallback; return; }
  fetch('/api/liqpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: amount, description: description, language: en ? 'en' : 'uk' })
  }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (p) {
    if (!p.data || !p.signature) throw new Error('no signature');
    var f = document.createElement('form');
    f.method = 'POST';
    f.action = 'https://www.liqpay.ua/api/3/checkout';
    ['data', 'signature'].forEach(function (k) {
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = k; i.value = p[k];
      f.appendChild(i);
    });
    document.body.appendChild(f);
    f.submit();
  }).catch(function () { location.href = fallback; });
}

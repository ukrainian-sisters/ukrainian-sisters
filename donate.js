/* Донати. METHOD: куди ведуть кнопки.
   'bank'    – до банківських реквізитів на сторінці «Як допомогти»
   'mono'    – до банки monobank із вибраною сумою
   'liqpay'  – до LiqPay (увімкнути, коли LiqPay зніме блокування shop_blocked від 22.12.2026) */
var METHOD = 'liqpay';
var MONO_JAR = 'https://send.monobank.ua/jar/7r2gEFTx3v';

(function () {
  if (METHOD !== 'bank') return;
  // без карткової оплати вибір суми не потрібен
  var s = document.createElement('style');
  s.textContent = '#donate-widget,.liqpay-mini .lp-mini-label~:not(button){display:none!important;}';
  document.head.appendChild(s);
})();

// Банка приймає від 10 до 29 999 грн; поза цими межами відкриваємо її без суми
var viaMono = false;
function monoUrl(amount, description) {
  var a = Number(amount);
  return MONO_JAR + '?' + (a >= 10 && a <= 29999 ? 'a=' + a + '&' : '') + 't=' + encodeURIComponent(description || '');
}

// Кнопка monobank над кожною кнопкою LiqPay, з тією самою сумою
document.addEventListener('DOMContentLoaded', function () {
  if (METHOD !== 'liqpay') return;
  var en = document.documentElement.lang === 'en';
  var s = document.createElement('style');
  s.textContent = '.btn-mono{display:block;width:100%;background:#24396F;color:#fff;border:0;cursor:pointer;font-family:inherit;font-weight:700;margin-bottom:10px;transition:background .18s}' +
    '.btn-mono:hover{background:#1A2A55}.btn-mono:focus-visible{outline:3px solid #3D5A9E;outline-offset:3px}' +
    '.btn-mono.big{padding:15px;border-radius:100px;font-size:15px}.btn-mono.mini{padding:10px 16px;border-radius:8px;font-size:.9rem}';
  document.head.appendChild(s);
  document.querySelectorAll('#btn-donate-main,.btn-liqpay-mini').forEach(function (lp) {
    var big = lp.id === 'btn-donate-main', m = document.createElement('button');
    m.type = 'button';
    m.className = 'btn-mono ' + (big ? 'big' : 'mini');
    m.textContent = big ? (en ? 'Donate via monobank' : 'Задонатити через monobank') : (en ? 'Support via monobank' : 'Підтримати через monobank');
    m.onclick = function () { viaMono = true; lp.onclick(); viaMono = false; };
    lp.parentNode.insertBefore(m, lp);
  });
});

function startDonation(amount, description) {
  var en = document.documentElement.lang === 'en';
  if (METHOD === 'bank') { location.href = (en ? '/en' : '') + '/help#bank-details'; return; }
  if (METHOD === 'mono' || viaMono) { viaMono = false; location.href = monoUrl(amount, description); return; }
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
  }).catch(function () { location.href = (en ? '/en' : '') + '/help#bank-details'; });
}

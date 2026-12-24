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

function startDonation(amount, description) {
  var en = document.documentElement.lang === 'en';
  if (METHOD === 'bank') { location.href = (en ? '/en' : '') + '/help#bank-details'; return; }
  if (METHOD === 'mono') { location.href = MONO_JAR + '?a=' + encodeURIComponent(amount) + '&t=' + encodeURIComponent(description || ''); return; }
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

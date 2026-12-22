/* Кнопки «Написати нам»: працюють і тоді, коли на пристрої немає поштової програми.
   Замість німого mailto показуємо вікно з адресою, копіюванням і Gmail. */
(function () {
  var en = document.documentElement.lang === 'en';
  var T = en ? { h: 'Write to us', p: 'Choose how to send your email.', gmail: 'Open in Gmail', app: 'Open mail app', copy: 'Copy address', ok: 'Copied', x: 'Close' }
             : { h: 'Напишіть нам', p: 'Оберіть, як надіслати листа.', gmail: 'Відкрити в Gmail', app: 'Поштова програма', copy: 'Копіювати адресу', ok: 'Скопійовано', x: 'Закрити' };
  var AMB = en ? 'Hello! I would like to become an ambassador of Ukrainian Sisters.\n\nMy name:\nCity / country:\nWhat I do:\nWhy this matters to me:\nLinks to my social media:\nHow to contact me:\n'
               : 'Вітаю! Хочу стати амбасадором «Українських сестер».\n\nМоє ім’я:\nМісто / країна:\nЧим займаюся:\nЧому це для мене важливо:\nПосилання на соцмережі:\nЯк зі мною зв’язатися:\n';
  var css = document.createElement('style');
  css.textContent = '.mail-d{border:0;border-radius:20px;padding:32px;width:min(420px,calc(100vw - 32px));margin:auto;font-family:Nunito,sans-serif;color:#1C1822;background:#fff}' +
    '.mail-d::backdrop{background:rgba(18,16,26,.6)}.mail-d h3{font:500 32px/1.1 "Cormorant Garamond",serif;color:#24396F;margin:0 0 8px}' +
    '.mail-d p{font-size:15px;color:#72606A;margin:0 0 6px}.mail-d b{display:block;font-size:17px;margin-bottom:20px;overflow-wrap:anywhere;user-select:all}' +
    '.mail-d a,.mail-d button{display:block;box-sizing:border-box;width:100%;margin-top:10px;padding:13px 20px;border:0;border-radius:100px;font:700 15px Nunito,sans-serif;text-align:center;text-decoration:none;cursor:pointer;background:#EDF0F7;color:#24396F}' +
    '.mail-d .main{background:#C94774;color:#fff}.mail-d .x{background:none;color:#72606A}.mail-d :focus-visible{outline:3px solid #3D5A9E;outline-offset:2px}';
  document.head.appendChild(css);

  function make(tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="mailto:"]');
    if (!a || a.closest('.mail-d') || !window.HTMLDialogElement) return;
    ev.preventDefault();
    var raw = a.getAttribute('href').slice(7), q = raw.indexOf('?');
    var to = q < 0 ? raw : raw.slice(0, q), subject = '';
    if (q >= 0) { var m = raw.slice(q + 1).match(/(?:^|&)subject=([^&]*)/); if (m) { try { subject = decodeURIComponent(m[1]); } catch (e) { subject = m[1]; } } }
    var body = a.closest('#ambassador') ? AMB : '';
    var d = document.createElement('dialog'); d.className = 'mail-d';
    var g = make('a', T.gmail, 'main'); g.target = '_blank'; g.rel = 'noopener';
    g.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    var app = make('a', T.app); app.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n')) : '');
    var c = make('button', T.copy); c.type = 'button';
    c.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(to).then(function () { c.textContent = T.ok; }); };
    var x = make('button', T.x, 'x'); x.type = 'button'; x.onclick = function () { d.close(); };
    var h = make('h3', T.h); h.id = 'mail-d-h'; d.setAttribute('aria-labelledby', 'mail-d-h');
    [h, make('p', T.p), make('b', to), g, app, c, x].forEach(function (e) { d.appendChild(e); });
    d.addEventListener('close', function () { d.remove(); a.focus(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d); d.showModal();
  });
})();

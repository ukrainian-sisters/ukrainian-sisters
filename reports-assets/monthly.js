/* Щомісячні звіти. Дані: /reports-assets/monthly.json (інструкція в README.md) */
(function () {
  var en = document.documentElement.lang === 'en';
  // [українською 1, 2-4, 5+], [English singular, plural]
  var L = {
    people_helped: [['людина отримала допомогу', 'людини отримали допомогу', 'людей отримали допомогу'], ['person helped', 'people helped']],
    families_helped: [['родина отримала допомогу', 'родини отримали допомогу', 'родин отримали допомогу'], ['family helped', 'families helped']],
    aid_sent_kg: [['гумдопомоги передано'], ['of aid sent out'], 'kg'],
    aid_received_kg: [['гумдопомоги отримано'], ['of aid received'], 'kg'],
    parcels: [['посилка відправлена', 'посилки відправлено', 'посилок відправлено'], ['parcel sent', 'parcels sent']],
    distributions: [['видача в хабі', 'видачі в хабі', 'видач у хабі'], ['hub distribution', 'hub distributions']],
    requests: [['звернення по допомогу', 'звернення по допомогу', 'звернень по допомогу'], ['request for help', 'requests for help']],
    registered: [['нова реєстрація', 'нові реєстрації', 'нових реєстрацій'], ['new registration', 'new registrations']],
    regions: [['область отримала допомогу', 'області отримали допомогу', 'областей отримали допомогу'], ['region reached', 'regions reached']],
    events: [['захід проведено', 'заходи проведено', 'заходів проведено'], ['event held', 'events held']],
    event_participants: [['учасник заходів', 'учасники заходів', 'учасників заходів'], ['event participant', 'event participants']],
    trained: [['з команди навчався', 'з команди пройшли навчання', 'з команди пройшли навчання'], ['team member trained', 'team members trained']],
    new_partners: [['новий партнер', 'нові партнери', 'нових партнерів'], ['new partner', 'new partners']],
    volunteers: [['волонтер залучений', 'волонтери залучено', 'волонтерів залучено'], ['volunteer involved', 'volunteers involved']],
    donations_uah: [['зібрано донатів'], ['raised in donations'], 'uah']
  };
  var UK = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
  var EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '\u00a0'); }
  function label(key, n) {
    var f = L[key][en ? 1 : 0];
    if (f.length === 1) return f[0];
    if (en) return n === 1 ? f[0] : f[1];
    var a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2];
  }
  function value(key, n) {
    var u = L[key][2], s = fmt(n);
    if (u === 'kg') return s + (en ? '\u00a0kg' : '\u00a0кг');
    if (u === 'uah') return en ? 'UAH\u00a0' + s : s + '\u00a0грн';
    return s;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function name(k) { var p = k.split('-'); return (en ? EN : UK)[p[1] - 1] + ' ' + p[0]; }
  function numbers(m, max) {
    var box = el('div', 'nums');
    Object.keys(m.numbers).filter(function (k) { return L[k]; }).slice(0, max || 99).forEach(function (k) {
      var d = el('div');
      d.appendChild(el('b', '', value(k, m.numbers[k])));
      d.appendChild(el('span', '', label(k, m.numbers[k])));
      box.appendChild(d);
    });
    return box;
  }
  function card(m) {
    var c = el('article', 'month'), side = el('div'), main = el('div');
    c.id = 'm' + m.month;
    side.appendChild(el('h3', '', name(m.month)));
    if (/^https:\/\/(www\.)?instagram\.com\//.test(m.instagram || '')) {
      var a = el('a', 'ig', en ? 'See the Instagram post' : 'Допис в Instagram');
      a.href = m.instagram; a.target = '_blank'; a.rel = 'noopener';
      side.appendChild(a);
    }
    main.appendChild(numbers(m));
    main.appendChild(el('p', 'txt', en ? m.en : m.uk));
    c.appendChild(side); c.appendChild(main);
    return c;
  }

  fetch('/reports-assets/monthly.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    var all = d.months.slice().sort(function (a, b) { return a.month < b.month ? 1 : -1; });
    var list = document.getElementById('months'), tabs = document.getElementById('ytabs'), latest = document.getElementById('latest-month');
    if (latest && all[0]) {
      latest.textContent = '';
      latest.appendChild(el('strong', '', name(all[0].month)));
      latest.appendChild(numbers(all[0], 3));
    }
    if (!list) return;
    var years = all.map(function (m) { return m.month.slice(0, 4); }).filter(function (y, i, a) { return a.indexOf(y) === i; });
    function show(y) {
      list.textContent = '';
      all.filter(function (m) { return m.month.slice(0, 4) === y; }).forEach(function (m) { list.appendChild(card(m)); });
      Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', b.textContent === y); });
    }
    years.forEach(function (y) {
      var b = el('button', '', y); b.type = 'button';
      b.onclick = function () { show(y); }; tabs.appendChild(b);
    });
    var h = (location.hash.match(/^#m(\d{4})-\d\d$/) || [])[1];
    show(years.indexOf(h) >= 0 ? h : years[0]);
    if (h) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch(function () {
    var list = document.getElementById('months');
    if (list) list.textContent = en ? 'The reports could not be loaded. Please refresh the page.' : 'Не вдалося завантажити звіти. Оновіть сторінку, будь ласка.';
  });
})();

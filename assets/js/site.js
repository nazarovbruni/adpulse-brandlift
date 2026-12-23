// Оглавление статьи из заголовков H2 и отправка формы заявки.
(function () {
  var src = document.querySelector('[data-toc-source]');
  var toc = document.querySelector('.toc');
  if (src && toc) {
    var hs = src.querySelectorAll('h2');
    if (hs.length >= 3) {
      var ol = toc.querySelector('ol');
      hs.forEach(function (h, i) {
        if (!h.id) h.id = 'razdel-' + (i + 1);
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        ol.appendChild(li);
      });
      toc.hidden = false;
    }
  }

  // Закрывать выпадающее меню при клике вне его
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.nav details[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });

  // Форма: на GitHub Pages нет сервера, поэтому открываем письмо с заполненными полями
  document.querySelectorAll('form[data-lead]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(f);
      var body = 'Имя: ' + (d.get('name') || '') + '\nКонтакт: ' + (d.get('contact') || '') +
        '\nКто: ' + (d.get('who') || '') + '\nЗадача: ' + (d.get('task') || '') + '\nСтраница: ' + location.href;
      var note = f.querySelector('.form-note');
      if (note) note.hidden = false;
      location.href = 'mailto:hello@getads.ru?subject=' + encodeURIComponent('Заявка adpulse Brand Lift') +
        '&body=' + encodeURIComponent(body);
    });
  });

  // Демо-отчёт: окно с формой почты
  var dlg = document.getElementById('demo');
  if (dlg) {
    var form = dlg.querySelector('[data-demo-form]');
    var show = function (step) {
      form.querySelectorAll('[data-step]').forEach(function (d) { d.hidden = d.getAttribute('data-step') !== step; });
    };
    var open = function (e) {
      if (e) e.preventDefault();
      show('ask');
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      var inp = form.querySelector('input[type=email]'); if (inp) inp.focus();
    };
    var close = function () { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    document.querySelectorAll('[data-demo]').forEach(function (b) { b.addEventListener('click', open); });
    dlg.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    if (location.hash === '#demo') open();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var email = (fd.get('email') || '').trim();
      var endpoint = form.getAttribute('data-endpoint');
      var btn = form.querySelector('[type=submit]');
      var err = form.querySelector('.form-error');
      if (!endpoint) { show('direct'); return; }
      btn.disabled = true; btn.textContent = 'Отправляем…'; err.hidden = true;
      var body = new URLSearchParams();
      body.append('email', email);
      body.append('company', fd.get('company') || '');
      body.append('page', location.href);
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () {
          form.querySelector('[data-email]').textContent = email;
          show('sent');
          if (window.ym && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', 'demo_report');
        })
        .catch(function () { err.hidden = false; })
        .then(function () { btn.disabled = false; btn.textContent = 'Получить демо-отчёт'; });
    });
  }
})();


/* Калькулятор Brand Lift: порог, выборка, минимальный заметный прирост */
(function () {
  var Z = { 80: 1.2816, 90: 1.6449, 95: 1.96, 99: 2.5758 }, ZP = 0.8416;
  var CONV = { place: 0.0008, cross: 0.00025 };       // доля охвата, которая заполняет анкету (оценка)
  var GATE = { place: 1.5, cross: 8 };                 // порог охвата, млн
  function fmt(x, d) { return Number(x).toLocaleString('ru-RU', { maximumFractionDigits: d == null ? 1 : d }); }
  document.querySelectorAll('[data-calc]').forEach(function (box) {
    var f = box.querySelector('form'), out = function (k) { return box.querySelector('[data-out="' + k + '"]'); };
    function val(n) { var el = f.elements[n]; return el ? parseFloat(String(el.value).replace(',', '.')) || 0 : 0; }
    function radio(n) { var r = f.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }
    function run() {
      var mode = radio('mode'), src = radio('src');
      box.querySelectorAll('[data-show]').forEach(function (el) {
        var k = el.getAttribute('data-show');
        el.hidden = !(k === src || k === mode || (k === 'reach' && src === 'reach'));
        if (k === 'reach') el.hidden = src !== 'reach';
        if (k === 'budget') el.hidden = src !== 'budget';
        if (k === 'cross') el.hidden = mode !== 'cross';
      });
      var reach = src === 'reach' ? val('reach') : (val('cpm') > 0 && val('freq') > 0 ? val('budget') / val('cpm') * 1000 / val('freq') / 1e6 : 0);
      var n = val('n') || 1200, p = Math.min(Math.max(val('base'), 1), 90) / 100, conf = val('conf') || 90;
      var expected = reach * 1e6 * CONV[mode], nEff = Math.max(100, Math.min(n, expected));
      var mde = (Z[conf] + ZP) * Math.sqrt(2 * p * (1 - p) / nEff) * 100;
      var need = n / CONV[mode] / 1e6;
      var gateOk = reach >= GATE[mode] && (mode !== 'cross' || (reach > GATE.cross && val('instream') >= 60));
      out('mde').textContent = fmt(mde, 1);
      out('mdeText').textContent = 'Если реклама поднимет показатель на ' + fmt(mde, 1) + ' п.п. и больше, исследование уверенно это покажет.' + (expected < n ? ' Расчёт — по ' + fmt(Math.round(nEff), 0) + ' анкетам, на которые хватит охвата.' : '');
      out('reach').textContent = reach > 0 ? fmt(reach, 2) + ' млн' : '—';
      out('need').textContent = 'от ' + fmt(Math.max(need, GATE[mode]), 1) + ' млн';
      out('gate').textContent = mode === 'place'
        ? (gateOk ? '✓ охват от 1,5 млн' : '✗ нужно от 1,5 млн')
        : (gateOk ? '✓ больше 8 млн, in-stream от 60%' : '✗ нужно больше 8 млн и от 60% in-stream');
      out('time').textContent = mode === 'place' ? 'сбор 3–4 недели' : '≈ месяц после кампании';
      var v = out('verdict');
      if (gateOk && expected >= n) { v.textContent = mode === 'place' ? 'Кампания подходит для замера. Отчёт — через 10 секунд после набора выборки.' : 'Кампания подходит для сквозного замера. Опрос — после кампании, отчёт примерно через месяц.'; v.className = 'calc-verdict ok'; }
      else if (!gateOk) { v.textContent = 'Охвата пока мало для этого типа замера. Увеличьте охват или выберите замер в рамках размещения — подскажем вариант.'; v.className = 'calc-verdict warn'; }
      else { v.textContent = 'Охвата хватит примерно на ' + fmt(Math.round(expected), 0) + ' анкет в тестовой группе. Для ' + fmt(n, 0) + ' нужен охват от ' + fmt(need, 1) + ' млн или выборка поменьше.'; v.className = 'calc-verdict warn'; }
    }
    f.addEventListener('input', run); f.addEventListener('change', run); run();
  });
})();

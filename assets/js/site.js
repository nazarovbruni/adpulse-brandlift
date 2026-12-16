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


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
})();

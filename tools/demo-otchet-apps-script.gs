/**
 * adpulse — отправка демо-отчёта на почту.
 * Сайт присылает сюда почту из формы. Скрипт записывает заявку в таблицу
 * и отправляет письмо со ссылкой на демо-отчёт.
 *
 * Установка — см. README.md, раздел «Демо-отчёт по почте».
 */

// ===== Настройки =====
var REPORT_URL = 'https://drive.google.com/uc?export=download&id=1QS2Tju7BES3O0Mqai6hIz9FGQXGLSbz0';
var REPORT_VIEW_URL = 'https://drive.google.com/file/d/1QS2Tju7BES3O0Mqai6hIz9FGQXGLSbz0/view';
var SENDER_NAME = 'adpulse by getads';
var REPLY_TO = 'hello@getads.ru';
var NOTIFY_TO = ''; // почта менеджера для уведомлений о новых заявках; пусто — без уведомлений
var SHEET_NAME = 'Демо-отчёт';
// =====================

function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return out_('bad_email');

  // Защита от повторных отправок: не чаще раза в 10 минут на один адрес
  var cache = CacheService.getScriptCache();
  if (cache.get(email)) return out_('ok');
  cache.put(email, '1', 600);

  var company = String(p.company || '').slice(0, 200);
  var page = String(p.page || '').slice(0, 500);
  sheet_().appendRow([new Date(), email, company, page]);

  MailApp.sendEmail({
    to: email,
    name: SENDER_NAME,
    replyTo: REPLY_TO,
    subject: 'Демо-отчёт Brand Lift от adpulse',
    htmlBody:
      '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#111">' +
      '<p>Здравствуйте!</p>' +
      '<p>Спасибо за интерес к adpulse. Демо-отчёт Brand Lift — по ссылке:</p>' +
      '<p><a href="' + REPORT_URL + '" style="display:inline-block;background:#E14D00;color:#fff;' +
      'padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">Скачать демо-отчёт (PDF)</a></p>' +
      '<p>Если кнопка не открывается: <a href="' + REPORT_VIEW_URL + '">' + REPORT_VIEW_URL + '</a></p>' +
      '<p>В отчёте — бренд-метрики тестовой и контрольной группы, разрезы по гео и частоте показов, выводы и рекомендации.</p>' +
      '<p>Хотите такой же замер для своей кампании? Просто ответьте на это письмо.</p>' +
      '<p>— Команда adpulse by getads</p></div>'
  });

  if (NOTIFY_TO) {
    MailApp.sendEmail(NOTIFY_TO, 'Новая заявка на демо-отчёт: ' + email,
      'Почта: ' + email + '\nКомпания: ' + company + '\nСтраница: ' + page);
  }
  return out_('ok');
}

function doGet() { return out_('alive'); }

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) { ss = SpreadsheetApp.openById(id); }
  else {
    ss = SpreadsheetApp.create('adpulse — заявки на демо-отчёт');
    props.setProperty('SHEET_ID', ss.getId());
  }
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Дата', 'Почта', 'Компания', 'Страница']);
  }
  return sh;
}

function out_(status) {
  return ContentService.createTextOutput(JSON.stringify({ status: status }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Запустите один раз вручную, чтобы выдать скрипту разрешения и создать таблицу
function setup() {
  var sh = sheet_();
  Logger.log('Таблица: ' + sh.getParent().getUrl());
}

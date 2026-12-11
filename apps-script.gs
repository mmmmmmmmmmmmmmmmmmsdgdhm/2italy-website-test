// ============================================================
// 2italy — Google Apps Script (deployed version)
// Edit in: Google Sheet → Extensions → Apps Script
// After changes: Deploy → Manage deployments → ✏️ → Version: New version → Deploy
// (keeps the same URL used by app/consultation and app/scholarship)
// ============================================================

var SHEET_ID = '1wAPwF43s2QkEM0gcqq-kfBD0aMy6Udy0p6bn9v-YGD4';

function doPost(e) {
  if (isScholarship(e)) return handleScholarship(e);
  // Lock so two students submitting at the same moment never get the same serial
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    // Consultations → first tab (Sheet1). Keep Sheet1 as the leftmost tab.
    var sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    var serial = nextSerial(sheet);
    // Serial goes in the last column (O) so existing columns don't move
    sheet.appendRow([
      new Date(), asText(data.name), asText(data.email), asText(data.country), asText(data.city),
      asText(data.whatsapp), asText(data.level), asText(data.program), asText(data.grade),
      asText(data.englishCertificate), asText(data.funds), asText(data.goals), 'NO', asText(data.vipCode), serial
    ]);
    notifyNewLead(data, serial);
    return ContentService.createTextOutput(JSON.stringify({status:'success', serial: serial}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({status:'error'}))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Sheets treats text starting with + = - @ as a formula: "+962 791…" became #ERROR!
// A leading apostrophe stores it as plain text (the apostrophe itself is not shown).
function asText(value) {
  var v = value == null ? '' : String(value);
  return /^[+=\-@]/.test(v) ? "'" + v : v;
}

// ── Serial numbers (2IT10-001, 2IT10-002, …) ──────────────────
var SERIAL_PREFIX = '2IT10-';
var SERIAL_COLUMN = 15; // column O

function formatSerial(n) {
  return SERIAL_PREFIX + (n < 1000 ? ('00' + n).slice(-3) : n);
}

// Counter is stored in Script Properties. On first use it starts after the
// rows already in the sheet (row 1 = headers), so old leads keep their place.
function nextSerial(sheet) {
  var props = PropertiesService.getScriptProperties();
  var last = Number(props.getProperty('lastSerial'));
  if (!last) last = Math.max(sheet.getLastRow() - 1, 0);
  last += 1;
  props.setProperty('lastSerial', String(last));
  return formatSerial(last);
}

// Run ONCE by hand (Run ▶ backfillSerials): numbers every existing lead in
// order (row 2 = 001) and syncs the counter so the next lead continues after them.
function backfillSerials() {
  var sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
  var lastRow = sheet.getLastRow();
  sheet.getRange(1, SERIAL_COLUMN).setValue('Serial No.');
  if (lastRow < 2) return;
  var range = sheet.getRange(2, SERIAL_COLUMN, lastRow - 1, 1);
  var values = range.getValues();
  for (var i = 0; i < values.length; i++) {
    values[i][0] = formatSerial(i + 1);
  }
  range.setValues(values);
  PropertiesService.getScriptProperties().setProperty('lastSerial', String(lastRow - 1));
}

// ── Instant lead alert on Telegram ────────────────────────────
// The bot token and chat id live in Project Settings → Script properties
// (TELEGRAM_TOKEN, TELEGRAM_CHAT_ID), never in this file.
// A failed alert never blocks saving the lead.
function notifyNewLead(data, serial) {
  try {
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('TELEGRAM_TOKEN');
    var chatId = props.getProperty('TELEGRAM_CHAT_ID');
    if (!token || !chatId) return;

    var phone = String(data.whatsapp || '').replace(/\D/g, '').replace(/^00/, '');
    var lines = [
      '🔔 NEW LEAD ' + serial,
      '',
      '👤 ' + (data.name || '-') + ' (' + (data.country || '-') + (data.city ? ', ' + data.city : '') + ')',
      '🎓 ' + (data.level || '-') + ' · ' + (data.program || '-'),
      '📊 Grade: ' + (data.grade || '-'),
      '🇬🇧 English: ' + (data.englishCertificate || '-'),
      '💶 Funds: ' + (data.funds || '-'),
      '🗣 Form language: ' + (data.language === 'ar' ? 'Arabic' : 'English')
    ];
    if (data.vipCode) lines.push('⭐ VIP code: ' + data.vipCode);
    lines.push('', '📱 ' + (data.whatsapp || '-'));
    if (phone) lines.push('👉 Chat now: https://wa.me/' + phone);

    sendTelegram(token, chatId, lines.join('\n'));
  } catch (err) {
    console.error('Lead alert failed: ' + err);
  }
}

function sendTelegram(token, chatId, text) {
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    payload: { chat_id: chatId, text: text, disable_web_page_preview: 'true' },
    muteHttpExceptions: true
  });
}

// Run ONCE by hand (Run ▶ setupTelegram) after sending your bot any message.
// It finds your chat, saves it, and sends you a test alert.
function setupTelegram() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_TOKEN');
  if (!token) throw new Error('Add TELEGRAM_TOKEN in Project Settings → Script properties first.');
  var res = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates').getContentText());
  var updates = (res.result || []).filter(function (u) { return u.message; });
  if (!updates.length) throw new Error('No message found. Open your bot in Telegram, press Start, send "hi", then run this again.');
  var chatId = String(updates[updates.length - 1].message.chat.id);
  props.setProperty('TELEGRAM_CHAT_ID', chatId);
  sendTelegram(token, chatId, '✅ 2italy lead alerts are connected. New leads will appear here instantly.');
  console.log('Connected to chat ' + chatId);
}

// Scholarship waitlist → "Scholarship" tab (created automatically if missing)
function isScholarship(e) {
  try {
    return JSON.parse(e.postData.contents).type === 'scholarship';
  } catch(err) {
    return false;
  }
}

function handleScholarship(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName('Scholarship') || ss.insertSheet('Scholarship');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Email']);
    }
    sheet.appendRow([new Date(), asText(data.name), asText(data.email)]);
    return ContentService.createTextOutput(JSON.stringify({status:'success'}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({status:'error'}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

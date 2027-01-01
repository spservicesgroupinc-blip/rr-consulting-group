/**
 * R² Development Group — website inquiries
 * 1. Paste into Code.gs in a new standalone project at script.google.com.
 * 2. Run setup() once as the owner and authorize Sheets, Mail and triggers.
 *    The execution log shows the private spreadsheet URL. Re-running is safe.
 * 3. Deploy > New deployment > Web app. Execute as Me, access Anyone.
 * 4. Set VITE_GOOGLE_SCRIPT_URL on Vercel to the /exec URL, then rebuild.
 *    For updates edit the existing deployment and select a new version.
 * No customer data is returned by the public endpoint.
 */
const RR = {
  recipient: 'spservicesgroupinc@gmail.com',
  sheet: 'Inquiries',
  headers: ['Received', 'Name', 'Email', 'Business', 'Message', 'Request ID', 'Notification', 'Attempts', 'Last attempt'],
  maxAttempts: 5
};

function setup() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const id = props.getProperty('RR_SHEET_ID');
    const book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('R² Development Group — Website Inquiries');
    if (!id) props.setProperty('RR_SHEET_ID', book.getId());
    const sheet = book.getSheetByName(RR.sheet) ||
      (id ? book.insertSheet(RR.sheet) : book.getSheets()[0].setName(RR.sheet));
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, RR.headers.length).setValues([RR.headers])
        .setBackground('#171b24').setFontColor('#ffffff').setFontWeight('bold');
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, RR.headers.length, 165);
      sheet.setColumnWidth(3, 250);
      sheet.setColumnWidth(5, 400);
      sheet.getRange('B:F').setNumberFormat('@');
      sheet.getRange('E:E').setWrap(true);
      SpreadsheetApp.flush();
    }
    checkHeaders_(sheet);
    if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'retryNotifications')) {
      ScriptApp.newTrigger('retryNotifications').timeBased().everyMinutes(15).create();
    }
    console.log('Private inquiry sheet: ' + book.getUrl());
    console.log('Notifications go to ' + RR.recipient);
    return book.getUrl();
  } finally {
    lock.releaseLock();
  }
}

function checkHeaders_(sheet) {
  if (!sheet || sheet.getRange(1, 1, 1, RR.headers.length).getValues()[0]
    .some((value, index) => value !== RR.headers[index])) throw new Error('Check the Inquiries header row.');
}

function inquirySheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('RR_SHEET_ID');
  if (!id) throw new Error('Run setup first.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(RR.sheet);
  checkHeaders_(sheet);
  return sheet;
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function readInquiry_(raw) {
  if (!raw || raw.length > 16000) return null;
  let data;
  try { data = JSON.parse(raw); } catch (_) { return null; }
  if (!data || data.website || typeof data.requestId !== 'string' ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.requestId)) return null;
  const fields = ['name','email','business','message'];
  if (fields.some(key => typeof data[key] !== 'string')) return null;
  const [name, email, business, message] = fields.map(key => data[key].trim());
  if (!name || name.length > 100 || business.length > 150 || !message || message.length > 3000 ||
      /[\r\n\x00]/.test(name + business) || email.length > 254 ||
      !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return null;
  return {name, email, business, message, requestId: data.requestId};
}

function safeCell_(value) {
  return /^[=+@-]/.test(value) ? "'" + value : value;
}

function doPost(e) {
  const data = readInquiry_(e && e.postData && e.postData.contents);
  if (!data) return reply_({ok:false, error:'invalid'});
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ok:false, error:'busy'});
  try {
    const sheet = inquirySheet_();
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2, 6, last - 1, 1).createTextFinder(data.requestId)
        .matchEntireCell(true).findNext()) return reply_({ok:true, requestId:data.requestId});
    const cache = CacheService.getScriptCache();
    const key = 'sender:' + Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.email.toLowerCase()));
    const bucket = 'minute:' + Math.floor(Date.now() / 60000);
    const count = Number(cache.get(key) || 0);
    const total = Number(cache.get(bucket) || 0);
    if (count >= 3 || total >= 30) return reply_({ok:false, error:'busy'});
    const row = [new Date(), ...[data.name, data.email, data.business, data.message].map(safeCell_),
      data.requestId, 'Pending', 0, ''];
    sheet.getRange(last + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    try {
      cache.put(key, String(count + 1), 600);
      cache.put(bucket, String(total + 1), 60);
      notify_(sheet, last + 1, row);
    } catch (_) { console.error('Saved inquiry awaiting notification at row ' + (last + 1)); }
    return reply_({ok:true, requestId:data.requestId});
  } catch (_) {
    console.error('Inquiry storage unavailable. Check setup and spreadsheet access.');
    return reply_({ok:false, error:'unavailable'});
  } finally {
    lock.releaseLock();
  }
}

function notify_(sheet, rowNumber, row) {
  if (!MailApp.getRemainingDailyQuota()) return;
  const attempts = Number(row[7]) + 1;
  let status;
  try {
    MailApp.sendEmail({
      to: RR.recipient,
      replyTo: String(row[2]),
      subject: 'R² Development Group — Website inquiry',
      name: 'R² Development Group',
      body: ['Name: ' + row[1], 'Email: ' + row[2], 'Business: ' + (row[3] || 'Not provided'),
        '', String(row[4]), '', 'Inquiry ID: ' + row[5]].join('\n')
    });
    status = 'Sent';
  } catch (_) {
    status = attempts >= RR.maxAttempts ? 'Needs attention' : 'Pending';
  }
  sheet.getRange(rowNumber, 7, 1, 3).setValues([[status, attempts, new Date()]]);
  SpreadsheetApp.flush();
}

function retryNotifications() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const sheet = inquirySheet_();
    if (sheet.getLastRow() < 2) return;
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, RR.headers.length).getValues();
    let remaining = 10;
    for (let i = 0; i < rows.length && remaining > 0; i++) {
      if (rows[i][6] !== 'Pending' || !rows[i][5]) continue;
      if (!MailApp.getRemainingDailyQuota()) break;
      notify_(sheet, i + 2, rows[i]);
      remaining--;
    }
  } finally {
    lock.releaseLock();
  }
}


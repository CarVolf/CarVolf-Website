/**
 * CarVolf website enquiries → this Google Sheet.
 *
 * Setup: see README.md → "Contact form". In short: paste this into Extensions → Apps Script
 * of the Sheet, deploy as a Web app (Execute as: Me, Who has access: Anyone), and put the
 * web app URL in NEXT_PUBLIC_CONTACT_SHEET_URL before building the site.
 *
 * The website is static, so visitors' browsers post here directly and this URL is public.
 * Everything is checked again here: required fields, mobile format, lengths, the hidden
 * bot field, and a cap on rows per 10 minutes. Cells are stored as text, never formulas.
 */

var SHEET_NAME = "Enquiries";
var MAX_ROWS_PER_10_MIN = 30; // all visitors together; raises nothing beyond a spam burst
var COLUMNS = [
  ["submittedAt", "Submitted At (IST)"],
  ["name", "Name"],
  ["mobile", "Mobile"],
  ["email", "Email"],
  ["garage", "Garage"],
  ["state", "State"],
  ["city", "City"],
  ["cityTier", "City Tier"],
  ["branches", "Branches"],
  ["volume", "Vehicles a Month"],
  ["plan", "Plan of Interest"],
  ["demoTime", "Best Time to Call"],
  ["message", "Message"],
  ["page", "Page"],
];
var LIMITS = { name: 80, email: 120, garage: 120, state: 60, city: 60, message: 1000, page: 200 };

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var row = body.row || {};

    // Bot field filled in: accept silently, store nothing.
    if (row.website) return reply({ ok: true });

    var problem = validate(row);
    if (problem) return reply({ ok: false, error: problem });

    // Flood cap across all senders.
    var cache = CacheService.getScriptCache();
    var count = Number(cache.get("rows") || 0);
    if (count >= MAX_ROWS_PER_10_MIN) return reply({ ok: false, error: "busy" });
    cache.put("rows", String(count + 1), 600);

    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map(function (c) { return c[1]; }));
      sheet.setFrozenRows(1);
    }
    row.submittedAt = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    sheet.appendRow(COLUMNS.map(function (c) { return asText(row[c[0]], LIMITS[c[0]] || 60); }));
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: "server" });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function validate(row) {
  if (!String(row.name || "").trim()) return "name";
  if (!/^\+91[6-9]\d{9}$/.test(String(row.mobile || ""))) return "mobile";
  if (!String(row.garage || "").trim()) return "garage";
  if (!String(row.city || "").trim() || !String(row.state || "").trim()) return "location";
  return null;
}

/** Trim, cap the length, and keep anything starting with = + - @ as plain text. */
function asText(value, max) {
  var s = value === undefined || value === null ? "" : String(value).trim().slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

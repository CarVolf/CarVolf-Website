/**
 * CarVolf website enquiries → this Google Sheet.
 *
 * Setup: see README.md → "Contact form". In short: paste this into Extensions → Apps Script
 * of the Sheet, set the Script Property CONTACT_SHEET_SECRET, deploy as a Web app
 * (Execute as: Me, Who has access: Anyone), and put the web app URL in CONTACT_SHEET_URL.
 *
 * The website server sends {"secret": "...", "row": {...}} as the request body. Rows whose
 * secret doesn't match are refused, so only the website can write here.
 */

var SHEET_NAME = "Enquiries";
var COLUMNS = [
  ["submittedAt", "Submitted At (UTC)"],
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

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var expected = PropertiesService.getScriptProperties().getProperty("CONTACT_SHEET_SECRET");
    if (!expected || body.secret !== expected) return reply({ ok: false, error: "unauthorised" });

    var row = body.row || {};
    lock.waitLock(10000);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map(function (c) { return c[1]; }));
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(
      COLUMNS.map(function (c) {
        var v = row[c[0]];
        return v === undefined || v === null ? "" : String(v).slice(0, 2000);
      })
    );
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: "server" });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

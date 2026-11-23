/**
 * CarVolf website: copy each contact request to a Google Sheet and email it to the team.
 *
 * The enquiry itself is saved in Firestore (database "website") by the browser. Right after that,
 * the browser posts the same details here, and this script:
 *   1. adds a row to the Google Sheet "CV Business Request" (created in your Drive on first use), and
 *   2. emails the request to NOTIFY_TO.
 *
 * Setup (once), signed in as the Google account that owns the Sheet and sends the email:
 *   1. https://script.google.com → New project, name it "CarVolf enquiry email".
 *   2. Replace the code with this file and save.
 *   3. Run the function `setup` once (choose it in the toolbar, click Run, allow access). It creates
 *      the Sheet and prints its link in the Execution log.
 *   4. Deploy → New deployment → type Web app. Execute as: Me. Who has access: Anyone.
 *      Copy the Web app URL (ends in /exec) into NEXT_PUBLIC_ENQUIRY_EMAIL_URL, rebuild and deploy.
 * After editing this file: Deploy → Manage deployments → Edit → Version: New version → Deploy
 * (the URL stays the same).
 *
 * The URL is public (it is in the page), so this script decides everything that matters:
 * the recipient and Sheet are fixed here, every field is checked and trimmed, bot submissions are
 * dropped, cells are stored as text (never formulas), and daily caps stop a flood.
 */

var NOTIFY_TO = "carvolfgarage@gmail.com";
var SHEET_NAME = "CV Business Request";
var MAX_EMAILS_PER_DAY = 60; // free Gmail accounts can send about 100 a day through Apps Script
var MAX_ROWS_PER_DAY = 500;

var COLUMNS = [
  ["receivedAt", "Received (IST)"],
  ["name", "Name"],
  ["mobile", "Mobile"],
  ["email", "Email"],
  ["garage", "Garage"],
  ["city", "City"],
  ["state", "State"],
  ["cityTier", "City Tier"],
  ["branches", "Branches"],
  ["volume", "Vehicles a Month"],
  ["plan", "Plan of Interest"],
  ["demoTime", "Best Time to Call"],
  ["message", "Message"],
  ["id", "Firestore ID"],
];

/** Run once from the editor: creates the Sheet (if needed), grants access, logs its link. */
function setup() {
  var sheet = getSheet();
  Logger.log("Requests go to: " + sheet.getParent().getUrl());
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var q = body.enquiry || {};

    if (q.website) return reply({ ok: true }); // bot field filled in: drop silently
    if (!clean(q.name, 80) || !/^\+91[6-9]\d{9}$/.test(String(q.mobile || "")) || !clean(q.garage, 120)) {
      return reply({ ok: false, error: "invalid" });
    }

    var today = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");
    var receivedAt = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    var result = { ok: true, sheet: false, email: false };

    // 1. Google Sheet row (independent of the email: one failing never stops the other).
    try {
      if (underCap("rows-" + today, MAX_ROWS_PER_DAY)) {
        appendRow(q, receivedAt);
        result.sheet = true;
      }
    } catch (err) {
      result.sheetError = String(err).slice(0, 120);
    }

    // 2. Email copy.
    try {
      if (underCap("sent-" + today, MAX_EMAILS_PER_DAY) && MailApp.getRemainingDailyQuota() >= 5) {
        sendEmail(q);
        result.email = true;
      }
    } catch (err) {
      result.emailError = String(err).slice(0, 120);
    }

    return reply(result);
  } catch (err) {
    return reply({ ok: false, error: "server" });
  }
}

function appendRow(q, receivedAt) {
  var values = {
    receivedAt: receivedAt,
    name: clean(q.name, 80),
    mobile: String(q.mobile),
    email: clean(q.email, 120),
    garage: clean(q.garage, 120),
    city: clean(q.city, 60),
    state: clean(q.state, 60),
    cityTier: clean(q.cityTier, 10),
    branches: clean(q.branches, 20),
    volume: clean(q.volume, 20),
    plan: clean(q.plan, 20),
    demoTime: clean(q.demoTime, 20),
    message: clean(q.message, 1000),
    id: clean(q.id, 40),
  };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet().appendRow(COLUMNS.map(function (c) { return asText(values[c[0]]); }));
  } finally {
    lock.releaseLock();
  }
}

function sendEmail(q) {
  var email = clean(q.email, 120);
  var validEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  var location = [clean(q.city, 60), clean(q.state, 60)].filter(String).join(", ");
  var lines = [
    "New demo request from the CarVolf website.",
    "",
    "Name:            " + clean(q.name, 80),
    "Mobile:          " + q.mobile,
    "Email:           " + (email || "-"),
    "Garage:          " + clean(q.garage, 120),
    "Location:        " + location + (q.cityTier ? " (" + clean(q.cityTier, 10) + ")" : ""),
    "Branches:        " + (clean(q.branches, 20) || "-"),
    "Vehicles/month:  " + (clean(q.volume, 20) || "-"),
    "Plan:            " + (clean(q.plan, 20) || "-"),
    "Best time:       " + (clean(q.demoTime, 20) || "-"),
    "",
    "Message:",
    clean(q.message, 1000) || "-",
    "",
    "Also in the Google Sheet \"" + SHEET_NAME + "\" and in Firestore → website → enquiries → " + (clean(q.id, 40) || "?"),
    "Received " + Utilities.formatDate(new Date(), "Asia/Kolkata", "d MMM yyyy, h:mm a") + " IST",
  ];
  var options = { name: "CarVolf Website" };
  if (validEmail) options.replyTo = email; // reply goes straight to the customer
  MailApp.sendEmail(
    NOTIFY_TO,
    oneLine("Demo request: " + clean(q.garage, 120) + (location ? ", " + location : "")),
    lines.join("\n"),
    options
  );
}

/** The Sheet "CV Business Request", created once and remembered by ID. */
function getSheet() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("SHEET_ID");
  var ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } // deleted or no access
  }
  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_NAME);
    props.setProperty("SHEET_ID", ss.getId());
  }
  var sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.setName("Requests");
    sheet.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
  }
  return sheet;
}

/** Counts uses per key for the day; false once max is reached. */
function underCap(key, max) {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get(key) || 0);
  if (n >= max) return false;
  cache.put(key, String(n + 1), 6 * 60 * 60);
  return true;
}

/** Trimmed string capped at max characters; anything else becomes "". */
function clean(value, max) {
  return value === undefined || value === null ? "" : String(value).trim().slice(0, max);
}

/** Stored as text: values starting with = + - @ would otherwise run as formulas. */
function asText(value) {
  var s = value === undefined || value === null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/** Subjects must be one line. */
function oneLine(s) {
  return s.replace(/[\r\n]+/g, " ").slice(0, 150);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

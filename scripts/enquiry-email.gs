/**
 * CarVolf website: email a copy of each contact request to the team.
 *
 * The enquiry itself is saved in Firestore (database "website") by the browser. Right after that,
 * the browser posts the same details here and this script emails them to NOTIFY_TO.
 *
 * Setup (once), signed in as the Google account that should send the email:
 *   1. https://script.google.com → New project, name it "CarVolf enquiry email".
 *   2. Replace the code with this file and save.
 *   3. Deploy → New deployment → type Web app. Execute as: Me. Who has access: Anyone.
 *      Authorise (it asks to send email as you), then copy the Web app URL (ends in /exec).
 *   4. Set NEXT_PUBLIC_ENQUIRY_EMAIL_URL to that URL, rebuild and deploy the site.
 * After editing this file: Deploy → Manage deployments → Edit → New version (URL stays the same).
 *
 * The URL is public (it is in the page), so this script decides everything that matters:
 * the recipient is fixed here, every field is checked and trimmed, bot submissions are dropped,
 * and sending stops after MAX_PER_DAY emails so the account's daily quota is never exhausted.
 */

var NOTIFY_TO = "carvolfgarage@gmail.com";
var MAX_PER_DAY = 60; // free Gmail accounts can send about 100 a day through Apps Script

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var q = body.enquiry || {};

    if (q.website) return reply({ ok: true }); // bot field filled in: drop silently
    if (!clean(q.name, 80) || !/^\+91[6-9]\d{9}$/.test(String(q.mobile || "")) || !clean(q.garage, 120)) {
      return reply({ ok: false, error: "invalid" });
    }

    // Daily cap across all senders.
    var cache = CacheService.getScriptCache();
    var key = "sent-" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");
    var sent = Number(cache.get(key) || 0);
    if (sent >= MAX_PER_DAY || MailApp.getRemainingDailyQuota() < 5) return reply({ ok: false, error: "quota" });
    cache.put(key, String(sent + 1), 6 * 60 * 60);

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
      "Saved in Firestore → database \"website\" → enquiries → " + (clean(q.id, 40) || "?"),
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
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: "server" });
  }
}

/** Trimmed string capped at max characters; anything else becomes "". */
function clean(value, max) {
  return value === undefined || value === null ? "" : String(value).trim().slice(0, max);
}

/** Subjects must be one line. */
function oneLine(s) {
  return s.replace(/[\r\n]+/g, " ").slice(0, 150);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

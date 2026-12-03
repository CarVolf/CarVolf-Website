// Checks firestore.rules against the Firestore emulator.
// Run: npm run test:rules   (starts the emulator, runs this, stops it)
//
// Talks to the emulator's REST API with unsigned ID tokens, which only the emulator accepts.
// "Bearer owner" bypasses the rules, to set up data.

const PROJECT = "carvolf-garage";
const DB = "website";
const HOST = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080";
const BASE = `http://${HOST}/v1/projects/${PROJECT}/databases/${DB}/documents`;
const NAME = (path) => `projects/${PROJECT}/databases/${DB}/documents/${path}`;

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function token({ email, verified = true, provider = "google.com" } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const uid = (email ?? "anon").replace(/\W/g, "");
  const claims = { iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT, iat: now, exp: now + 3600, sub: uid, user_id: uid, firebase: { sign_in_provider: provider } };
  if (email) Object.assign(claims, { email, email_verified: verified });
  return `${b64({ alg: "none", typ: "JWT" })}.${b64(claims)}.`;
}

const ADMIN = "Owner@Example.com"; // listed as owner@example.com: the check is case-insensitive
const OTHER = "visitor@example.com";
const as = {
  anon: {},
  owner: { Authorization: "Bearer owner" },
  admin: { Authorization: `Bearer ${token({ email: ADMIN })}` },
  adminUnverified: { Authorization: `Bearer ${token({ email: ADMIN, verified: false })}` },
  other: { Authorization: `Bearer ${token({ email: OTHER })}` },
};

async function call(method, url, who, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json", ...who }, body: body && JSON.stringify(body) });
  return res.status;
}

const contentWrite = (path, { version, by = ADMIN, json = '{"hero":{}}', extra = {} }) => ({
  update: {
    name: NAME(path),
    fields: { json: { stringValue: json }, version: { integerValue: String(version) }, updatedBy: { stringValue: by }, ...extra },
  },
  updateTransforms: [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }],
});
const commit = (who, writes) => call("POST", `${BASE}:commit`, who, { writes });
const publish = (who, version, opts = {}) =>
  commit(who, [contentWrite("content/live", { version, ...opts }), contentWrite(`contentHistory/h${version}-${Math.random().toString(36).slice(2)}`, { version, ...opts })]);

const enquiry = {
  name: { stringValue: "Test" }, mobile: { stringValue: "+919876543210" }, email: { stringValue: "" }, garage: { stringValue: "Garage" },
  state: { stringValue: "Rajasthan" }, city: { stringValue: "Jaipur" }, cityTier: { stringValue: "Tier 2" }, message: { stringValue: "" }, page: { stringValue: "/" },
};

let failed = 0;
async function expect(label, statusPromise, allowed) {
  const status = await statusPromise;
  const ok = allowed ? status >= 200 && status < 300 : status === 403;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${allowed ? "allow" : "deny "}  ${label}  (HTTP ${status})`);
}

// Fresh state.
await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/${DB}/documents`, { method: "DELETE" });
await call("PATCH", `${BASE}/admins/owner@example.com`, as.owner, { fields: {} });

// Content: public read of content/live only.
const getLive = (who) => call("GET", `${BASE}/content/live`, who);
const missing = await getLive(as.anon);
console.log(`${missing === 404 ? "PASS" : "FAIL"}  allow  visitor gets content/live before anything is published  (HTTP ${missing}, 404 = not there yet)`);
if (missing !== 404) failed++;

await expect("visitor publishes content", publish(as.anon, 1), false);
await expect("signed-in non-admin publishes content", publish(as.other, 1, { by: OTHER }), false);
await expect("admin with an unverified email publishes", publish(as.adminUnverified, 1), false);
await expect("admin publishes with someone else's name in updatedBy", publish(as.admin, 1, { by: OTHER }), false);
await expect("admin publishes version 2 as the first version", publish(as.admin, 2), false);
await expect("admin publishes an extra field", publish(as.admin, 1, { extra: { html: { stringValue: "<script>" } } }), false);
await expect("admin publishes an empty document body", publish(as.admin, 1, { json: "" }), false);
await expect("admin publishes version 1 with its history copy", publish(as.admin, 1), true);
await expect("admin publishes version 1 again (someone already did)", publish(as.admin, 1), false);
await expect("admin skips to version 3", publish(as.admin, 3), false);
await expect("admin publishes version 2", publish(as.admin, 2), true);
await expect("admin writes content/live without a history copy", commit(as.admin, [contentWrite("content/live", { version: 3 })]), true);
await expect("admin writes a history copy that doesn't match content/live", commit(as.admin, [contentWrite("contentHistory/x", { version: 99 })]), false);
await expect("admin writes a document other than content/live", commit(as.admin, [contentWrite("content/draft", { version: 1 })]), false);
await expect("admin deletes content/live", call("DELETE", `${BASE}/content/live`, as.admin), false);
await expect("visitor gets content/live", getLive(as.anon), true);
await expect("visitor lists content", call("GET", `${BASE}/content`, as.anon), false);
await expect("visitor reads history", call("GET", `${BASE}/contentHistory`, as.anon), false);
await expect("non-admin reads history", call("GET", `${BASE}/contentHistory`, as.other), false);
await expect("admin reads history", call("GET", `${BASE}/contentHistory`, as.admin), true);

// Admin list.
await expect("admin gets their own admins entry", call("GET", `${BASE}/admins/owner@example.com`, as.admin), true);
await expect("non-admin gets an admin's entry", call("GET", `${BASE}/admins/owner@example.com`, as.other), false);
await expect("signed-in user adds themselves as admin", call("PATCH", `${BASE}/admins/visitor@example.com`, as.other, { fields: {} }), false);
await expect("admin adds another admin", call("PATCH", `${BASE}/admins/visitor@example.com`, as.admin, { fields: {} }), false);
await expect("admin lists admins", call("GET", `${BASE}/admins`, as.admin), false);

// Enquiries: visitors create, admins read only.
await expect(
  "visitor sends an enquiry",
  commit(as.anon, [{ update: { name: NAME("enquiries/e1"), fields: enquiry }, updateTransforms: [{ fieldPath: "submittedAt", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }]),
  true,
);
await expect("visitor reads enquiries", call("GET", `${BASE}/enquiries`, as.anon), false);
await expect("non-admin reads enquiries", call("GET", `${BASE}/enquiries`, as.other), false);
await expect("admin reads enquiries", call("GET", `${BASE}/enquiries`, as.admin), true);
await expect("admin edits an enquiry", call("PATCH", `${BASE}/enquiries/e1?updateMask.fieldPaths=name`, as.admin, { fields: { name: { stringValue: "X" } } }), false);
await expect("admin deletes an enquiry", call("DELETE", `${BASE}/enquiries/e1`, as.admin), false);

console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);

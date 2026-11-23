import { site } from "@/config/site";
import { enquirySchema, type EnquiryField, type EnquiryState } from "@/lib/enquiry";

/*
 * Contact form → Google Sheet, straight from the browser.
 *
 * The site is a static export on Firebase Hosting (no server), so the browser POSTs the row
 * to the Apps Script web app (docs/google-apps-script.gs). That URL is public by design: the
 * script itself re-validates every row, drops bot submissions and caps how many rows it
 * accepts per minute. Checks here are for the visitor's benefit, not a security boundary.
 *
 * Apps Script sends no CORS headers, so the request is "no-cors": the browser can't read the
 * reply. A request that leaves the browser counts as sent; network failures still show an error.
 */

const SHEET_URL = process.env.NEXT_PUBLIC_CONTACT_SHEET_URL ?? "";
const MIN_FILL_MS = 3_000; // humans take longer than this to fill the form
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000, key: "cv-enquiry-sent" };

/** Spreadsheets run cells starting with = + - @ as formulas; store them as text instead. */
function cell(value: string) {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

/** Per-browser limit on repeat sends (a courtesy check; the script enforces its own limit). */
function recentSends(): number[] {
  try {
    const now = Date.now();
    const list = JSON.parse(localStorage.getItem(RATE_LIMIT.key) ?? "[]") as number[];
    return list.filter((t) => now - t < RATE_LIMIT.windowMs);
  } catch {
    return [];
  }
}
function recordSend(list: number[]) {
  try {
    localStorage.setItem(RATE_LIMIT.key, JSON.stringify([...list, Date.now()]));
  } catch {
    /* storage blocked: skip */
  }
}

const GENERIC_ERROR = `We couldn't send your details. Check your connection and try again, or email us at ${site.email}.`;

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

  // Bot filters. Report success so a bot learns nothing; nothing is sent.
  const renderedAt = Number(raw.t);
  const age = Date.now() - renderedAt;
  if (raw.website || !Number.isFinite(renderedAt) || age < MIN_FILL_MS || age > MAX_FORM_AGE_MS) {
    return { status: "success", name: "" };
  }

  const sends = recentSends();
  if (sends.length >= RATE_LIMIT.max) {
    return { status: "error", message: "You've already sent a few enquiries. Wait a few minutes and try again.", values: raw };
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<EnquiryField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as EnquiryField;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Check the highlighted fields.", fieldErrors, values: raw };
  }

  const e = parsed.data;
  const row = {
    name: cell(e.name),
    mobile: e.mobile,
    email: cell(e.email),
    garage: cell(e.garage),
    state: e.state,
    city: cell(e.city),
    cityTier: e.cityTier,
    branches: e.branches,
    volume: e.volume,
    plan: e.plan,
    demoTime: e.demoTime,
    message: cell(e.message),
    page: cell(window.location.href.slice(0, 200)),
    website: raw.website ?? "", // honeypot, re-checked by the script
  };

  if (!SHEET_URL) {
    if (process.env.NODE_ENV !== "production") {
      // Local development without a Sheet: show what would be sent (nothing leaves the machine).
      console.info("[enquiry] NEXT_PUBLIC_CONTACT_SHEET_URL not set; not sent:", row);
      return { status: "success", name: e.name };
    }
    return { status: "error", message: GENERIC_ERROR, values: raw };
  }

  try {
    await fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // a "simple" request: no CORS preflight
      body: JSON.stringify({ row }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { status: "error", message: GENERIC_ERROR, values: raw };
  }

  recordSend(sends);
  return { status: "success", name: e.name };
}

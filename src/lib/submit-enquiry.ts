import { site } from "@/config/site";
import { enquirySchema, type EnquiryField, type EnquiryState } from "@/lib/enquiry";

/*
 * Contact form → Firestore database "website", collection "enquiries".
 *
 * The site is a static export (no server), so the browser writes the enquiry itself. What it
 * may write is enforced by firestore.rules: create only, exact fields, types, lengths and
 * allowed values, and the server's own timestamp. Nothing can be read back from the site.
 * The checks here are for the visitor's benefit; the rules are the security boundary.
 */

const MIN_FILL_MS = 3_000; // humans take longer than this to fill the form
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000, key: "cv-enquiry-sent" };

/** Per-browser limit on repeat sends (a courtesy check, not a security control). */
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

/*
 * Email copy to the team (scripts/enquiry-email.gs, a Google Apps Script web app). Sent after
 * the enquiry is saved and never awaited: the visitor's request is already safe in Firestore, so
 * a failed email must not turn into an error on screen. Apps Script sends no CORS headers, so
 * this is a "no-cors" request whose reply can't be read; keepalive lets it finish even if the
 * visitor leaves the page straight away.
 */
const EMAIL_URL = process.env.NEXT_PUBLIC_ENQUIRY_EMAIL_URL ?? "";

function emailCopy(enquiry: Record<string, string>) {
  if (!EMAIL_URL) return;
  fetch(EMAIL_URL, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" }, // a "simple" request: no CORS preflight
    body: JSON.stringify({ enquiry }),
  }).catch(() => {
    /* the enquiry is saved; the team still sees it in Firestore */
  });
}

const STALE_PAGE_ERROR = "This page has been updated since you opened it. Reload the page and send your details again.";

/*
 * Firestore SDK, loaded once. Started when the visitor first touches the form (preloadEnquiryForm)
 * rather than on submit, so it is ready in time and a later deploy can't remove it from under them.
 */
let sdkPromise: Promise<[typeof import("firebase/firestore/lite"), typeof import("@/lib/firebase")]> | null = null;
function loadSdk() {
  sdkPromise ??= Promise.all([import("firebase/firestore/lite"), import("@/lib/firebase")]);
  return sdkPromise;
}
export function preloadEnquiryForm() {
  loadSdk().catch(() => {
    sdkPromise = null; // retried on submit
  });
}

const GENERIC_ERROR = `We couldn't send your details. Check your connection and try again, or email us at ${site.email}.`;

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

  // Bot filters. Report success so a bot learns nothing; nothing is saved.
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

  let sdk: Awaited<ReturnType<typeof loadSdk>>;
  try {
    sdk = await loadSdk();
  } catch (err) {
    // The page's code files were replaced by a newer deploy while this tab was open.
    console.error("[enquiry] could not load the form code", err instanceof Error ? err.message : err);
    sdkPromise = null; // allow a retry
    return { status: "error", message: STALE_PAGE_ERROR, values: raw };
  }

  let id: string;
  try {
    const [{ addDoc, collection, serverTimestamp }, { enquiriesDb }] = sdk;
    const saved = await addDoc(collection(enquiriesDb(), "enquiries"), {
      name: e.name,
      mobile: e.mobile,
      email: e.email,
      garage: e.garage,
      state: e.state,
      city: e.city,
      cityTier: e.cityTier,
      branches: e.branches,
      volume: e.volume,
      plan: e.plan,
      demoTime: e.demoTime,
      message: e.message,
      page: window.location.href.slice(0, 200),
      submittedAt: serverTimestamp(),
    });
    id = saved.id;
  } catch (err) {
    console.error("[enquiry] save failed", err instanceof Error ? err.message : err);
    return { status: "error", message: GENERIC_ERROR, values: raw };
  }

  // Saved. Nothing after this point may turn the result into an error.
  try {
    emailCopy({ ...e, id });
  } catch {
    /* the enquiry is saved; the team still sees it in Firestore */
  }
  recordSend(sends);
  return { status: "success", name: e.name };
}

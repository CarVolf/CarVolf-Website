"use server";

import { headers } from "next/headers";
import { site } from "@/config/site";
import { enquirySchema, type EnquiryField, type EnquiryState } from "@/lib/enquiry";

/*
 * Contact form → Google Sheet.
 *
 * The browser never sees where submissions go: this action validates the form, filters
 * obvious bots, then POSTs the row to a Google Apps Script web app (docs/google-apps-script.gs)
 * with a shared secret. Configure CONTACT_SHEET_URL and CONTACT_SHEET_SECRET on the server.
 */

const MIN_FILL_MS = 3_000; // humans take longer than this to fill eight fields
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const UPSTREAM_TIMEOUT_MS = 8_000;

// Best effort, per server instance: stops a single client hammering the form. A serverless
// deployment runs several instances, so this is a speed bump, not a guarantee.
const hits = new Map<string, number[]>();
function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > RATE_LIMIT.max;
}

/** Spreadsheets run cells starting with = + - @ as formulas; store them as text instead. */
function cell(value: string) {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

const GENERIC_ERROR = `We couldn't send your details. Try again, or email us at ${site.email}.`;

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

  // Bot filters. Report success so a bot learns nothing; nothing is stored.
  const renderedAt = Number(raw.t);
  const age = Date.now() - renderedAt;
  if (raw.website || !Number.isFinite(renderedAt) || age < MIN_FILL_MS || age > MAX_FORM_AGE_MS) {
    return { status: "success", name: "" };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) {
    return { status: "error", message: "Too many attempts from this connection. Wait a few minutes and try again.", values: raw };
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
    submittedAt: new Date().toISOString(),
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
    page: cell((h.get("referer") ?? "").slice(0, 200)),
  };

  const url = process.env.CONTACT_SHEET_URL;
  const secret = process.env.CONTACT_SHEET_SECRET;
  if (!url || !secret) {
    if (process.env.NODE_ENV !== "production") {
      // Local development without a Sheet: show what would be sent (no PII leaves the machine).
      console.info("[enquiry] CONTACT_SHEET_URL not set; not sent:", row);
      return { status: "success", name: e.name };
    }
    console.error("[enquiry] CONTACT_SHEET_URL or CONTACT_SHEET_SECRET is not set");
    return { status: "error", message: GENERIC_ERROR, values: raw };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // Apps Script reads the raw body
      body: JSON.stringify({ secret, row }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const result = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !result?.ok) {
      console.error("[enquiry] sheet rejected the row", res.status, result?.error ?? "no JSON body");
      return { status: "error", message: GENERIC_ERROR, values: raw };
    }
  } catch (err) {
    console.error("[enquiry] sheet request failed", err instanceof Error ? err.name : err);
    return { status: "error", message: GENERIC_ERROR, values: raw };
  }

  return { status: "success", name: e.name };
}

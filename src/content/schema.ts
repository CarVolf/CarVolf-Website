import { z } from "zod";
import { appDownloadUrl } from "@/content/app-link";
import { ICON_NAMES } from "@/content/icons";

/*
 * Everything on the home page that the admin panel (/admin) can edit, as one JSON document.
 *
 * The same schema checks content in three places: before the admin saves it, when the build bakes
 * it into the static HTML, and when the live page loads a newer copy. Content that fails the check
 * is never shown; the page keeps what it had (README → Admin panel).
 *
 * Some lists have a fixed length because the layout is built for that number: four rotating roles
 * (the CSS cycle), four quick facts, six How It Works steps, six feature bands (each has its own
 * product screen, which is code) and four plans (their codes link to the dashboard).
 *
 * Text is rendered as plain text by React, never as HTML. Links are limited to https, mailto, tel
 * and wa.me, built from checked values. The Android app link must be on Google Drive or GitHub.
 */

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (max: number) => text(max).min(1, "This can't be empty.");

const sectionIntro = z.object({
  eyebrow: required(40),
  title: required(120),
  /** The part of the title shown in the brand gradient. Must appear in the title; ignored otherwise. */
  highlight: text(60),
  body: text(400),
});

export const PHOTO_NAMES = ["front-desk", "workshop", "accounts", "store", "delivery", "team"] as const;

const business = z.object({
  name: required(60),
  company: text(80),
  tagline: required(160),
  appUrl: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || /^https:\/\/[^\s"<>]+$/.test(v), "Use a full https:// address, or leave it empty."),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Enter a valid email address, or leave it empty."),
  whatsapp: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[1-9]\d{9,14}$/.test(v), "Country code and number, digits only (e.g. 919876543210), or empty."),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[0-9 ()-]{6,20}$/.test(v), "Digits, spaces, +, - and brackets only, or empty."),
  address: text(200),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === "" || /^[0-9A-Z]{15}$/.test(v), "A GSTIN is 15 letters and digits, or leave it empty."),
  hours: text(80),
});

const plan = z.object({
  code: z.enum(["free", "professional", "business", "enterprise"]),
  name: required(30),
  /** Rupees per month including GST; null shows "Custom". */
  monthly: z.number().int("Whole rupees only.").min(0).max(10_000_000).nullable(),
  popular: z.boolean(),
  blurb: text(160),
  cta: required(30),
  limits: z.array(required(60)).max(6),
  includes: z.array(required(80)).max(12),
});

/** The Android app. An empty link keeps the section up with a "coming soon" message on the button. */
const android = z
  .object({
    link: text(400).refine(
      (v) => v === "" || appDownloadUrl(v) !== null,
      "Use a Google Drive link to the file (not a folder), or a GitHub release link ending in .apk.",
    ),
    version: text(20),
    minAndroid: text(10),
    /** As typed, e.g. "24.6 MB". Hidden when empty. */
    size: text(20),
  })
  .refine((a) => a.link === "" || a.version !== "", { path: ["version"], message: "Enter the app's version, e.g. 1.0.0." });

export const contentSchema = z.object({
  business,
  seo: z.object({
    title: required(80),
    description: required(200),
  }),
  hero: z.object({
    badge: text(60),
    rolesIntro: required(30),
    roles: z.array(required(26)).length(4),
    /** The h1 for search engines and screen readers (the visible headline is the rotating roles). */
    headline: required(200),
    lead: required(400),
    primaryCta: required(30),
    secondaryCta: required(30),
    trust: z.array(required(40)).max(4),
    facts: z.array(z.object({ value: required(30), label: required(60) })).length(4),
  }),
  overview: sectionIntro,
  workflow: sectionIntro.extend({
    cardLabel: required(60),
    steps: z.array(z.object({ icon: z.enum(ICON_NAMES), title: required(30), body: required(160) })).length(6),
  }),
  features: z
    .array(
      z.object({
        tab: required(20),
        eyebrow: required(40),
        title: required(80),
        highlight: text(60),
        body: required(300),
        caption: text(80),
        points: z.array(required(160)).min(1).max(5),
        photo: z.enum(PHOTO_NAMES),
        photoAlt: required(160),
        chipLabel: text(40),
        chipValue: text(40),
      }),
    )
    .length(6),
  modules: z.object({
    eyebrow: required(40),
    title: required(120),
    highlight: text(60),
    note: text(160),
    items: z.array(z.object({ icon: z.enum(ICON_NAMES), title: required(40) })).min(1).max(30),
  }),
  pricing: sectionIntro.extend({
    gstRate: z.number().min(0).max(28),
    yearlyDiscount: z.number().int("Whole percent only.").min(0).max(90),
    plans: z.array(plan).length(4),
  }),
  android,
  faq: sectionIntro.extend({
    items: z.array(z.object({ q: required(160), a: required(800) })).min(1).max(20),
  }),
  cta: z.object({
    title: required(120),
    highlight: text(60),
    body: text(300),
    button: required(30),
    whatsappMessage: required(200),
  }),
  contact: sectionIntro,
});

export type SiteContent = z.infer<typeof contentSchema>;
export type Plan = SiteContent["pricing"]["plans"][number];

/** Per-month price on yearly billing, rounded to the rupee. */
export function yearlyOf(monthly: number | null, discount: number) {
  return monthly === null ? null : Math.round(monthly * (1 - discount / 100));
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Stored content laid over the defaults: objects merge key by key, lists and values are replaced.
 * A field added to the schema later then comes from the defaults until someone edits it, so older
 * saved content keeps working.
 */
export function overDefaults(defaults: unknown, stored: unknown): unknown {
  if (!isObject(defaults) || !isObject(stored)) return stored === undefined ? defaults : stored;
  const out: Record<string, unknown> = { ...defaults };
  for (const [k, v] of Object.entries(stored)) if (k in defaults) out[k] = overDefaults(defaults[k], v);
  return out;
}

/** Parse stored JSON over the defaults. Returns null when it doesn't pass the schema. */
export function parseStored(json: string, defaults: SiteContent): SiteContent | null {
  try {
    const result = contentSchema.safeParse(overDefaults(defaults, JSON.parse(json)));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

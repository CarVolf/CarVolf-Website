import { DEFAULT_CONTENT } from "@/content/defaults";
import { parseStored, type SiteContent } from "@/content/schema";
import { FIRESTORE_EMULATOR, WEBSITE_DATABASE, firebaseConfig } from "@/lib/firebase";

/*
 * The saved content, read straight from Firestore's REST API: one small request with no SDK, so
 * it adds nothing to the page's script. Used by the build (to bake the content into the HTML) and
 * by the live page (to pick up saves made since the last deploy). firestore.rules allows anyone to
 * get content/live and nothing else.
 */

/** Firestore document holding the published content. */
export const LIVE_CONTENT_PATH = ["content", "live"] as const;

export type Published = { content: SiteContent; version: number };

/** The built-in content, before anything is saved. */
export const BUILT_IN: Published = { content: DEFAULT_CONTENT, version: 0 };

function liveUrl() {
  const base = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1"
    ? `http://${FIRESTORE_EMULATOR.host}:${FIRESTORE_EMULATOR.port}`
    : "https://firestore.googleapis.com";
  const doc = `projects/${firebaseConfig.projectId}/databases/${WEBSITE_DATABASE}/documents/${LIVE_CONTENT_PATH.join("/")}`;
  return `${base}/v1/${doc}?mask.fieldPaths=json&mask.fieldPaths=version&key=${firebaseConfig.apiKey}`;
}

type RestDoc = { fields?: { json?: { stringValue?: string }; version?: { integerValue?: string } } };

/**
 * The published content, or:
 *  - BUILT_IN when nothing has been saved yet (404);
 *  - null when it can't be read or doesn't pass the schema (the caller keeps what it has).
 */
export async function fetchPublished(init?: RequestInit): Promise<Published | null> {
  const res = await fetch(liveUrl(), init);
  if (res.status === 404) return BUILT_IN;
  if (!res.ok) throw new Error(`Content request failed: HTTP ${res.status}`);
  const doc = (await res.json()) as RestDoc;
  const json = doc.fields?.json?.stringValue;
  const version = Number(doc.fields?.version?.integerValue ?? NaN);
  if (!json || !Number.isInteger(version)) return null;
  const content = parseStored(json, DEFAULT_CONTENT);
  return content ? { content, version } : null;
}

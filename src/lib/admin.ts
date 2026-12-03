import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  writeBatch,
  type DocumentSnapshot,
  type Timestamp,
} from "firebase/firestore/lite";
import { DEFAULT_CONTENT } from "@/content/defaults";
import { LIVE_CONTENT_PATH } from "@/content/live";
import { contentSchema, overDefaults, type SiteContent } from "@/content/schema";
import { AUTH_EMULATOR_URL, firebaseApp, websiteDb } from "@/lib/firebase";

/*
 * Admin panel data access (only loaded on /admin). Who may do what is enforced by firestore.rules,
 * not here: signed in (Google, or email and password), a verified email, and a document for that
 * email in "admins".
 */

let auth: Auth | undefined;
export function adminAuth() {
  if (auth) return auth;
  auth = getAuth(firebaseApp());
  if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1") connectAuthEmulator(auth, AUTH_EMULATOR_URL, { disableWarnings: true });
  return auth;
}

export async function signIn() {
  if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1") {
    // Local testing: the Auth emulator accepts a made-up Google token, so no pop-up is needed.
    const email = window.prompt("Auth emulator: sign in as (any email)", "admin@example.com");
    if (!email) return;
    const idToken = JSON.stringify({ sub: email, email, email_verified: true });
    await signInWithCredential(adminAuth(), GoogleAuthProvider.credential(idToken));
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(adminAuth(), provider);
}

/**
 * Email and password sign-in. Accounts are created by the owner in the Firebase console
 * (Authentication → Users); sign-up from the site is turned off there (README → Admin panel).
 */
export async function signInWithPassword(email: string, password: string) {
  await signInWithEmailAndPassword(adminAuth(), email.trim(), password);
}

/**
 * Emails a link for setting a new password. Completing it also marks the email as verified, which
 * the rules require. Firebase sends the email only if the account exists, and says nothing either way.
 */
export async function sendSetPasswordEmail(email: string) {
  await sendPasswordResetEmail(adminAuth(), email.trim(), { url: `${window.location.origin}/admin` });
}

/** For a signed-in account whose email isn't verified yet. */
export async function sendVerificationEmail(user: User) {
  await sendEmailVerification(user, { url: `${window.location.origin}/admin` });
}

export function signOutAdmin() {
  return signOut(adminAuth());
}

/** On the allow-list: admins/{email} exists. The rules let a user read only their own entry. */
export async function isAdmin(user: User) {
  if (!user.email || !user.emailVerified) return false;
  try {
    return (await getDoc(doc(websiteDb(), "admins", user.email.toLowerCase()))).exists();
  } catch {
    return false;
  }
}

export type Saved = {
  /** The content to edit: stored content over the defaults (not yet checked against the schema). */
  content: SiteContent;
  version: number;
  updatedAt: Date | null;
  updatedBy: string;
};

type StoredDoc = { json: string; version: number; updatedAt?: Timestamp; updatedBy?: string };

function fromStored(data: StoredDoc): Saved {
  let stored: unknown = {};
  try {
    stored = JSON.parse(data.json);
  } catch {
    /* unreadable: start from the defaults */
  }
  return {
    content: overDefaults(DEFAULT_CONTENT, stored) as SiteContent,
    version: data.version,
    updatedAt: data.updatedAt?.toDate() ?? null,
    updatedBy: data.updatedBy ?? "",
  };
}

const liveRef = () => doc(websiteDb(), ...LIVE_CONTENT_PATH);

export async function loadLive(): Promise<Saved> {
  const snap = await getDoc(liveRef());
  if (!snap.exists()) return { content: structuredClone(DEFAULT_CONTENT), version: 0, updatedAt: null, updatedBy: "" };
  return fromStored(snap.data() as StoredDoc);
}

export type SaveResult =
  | { ok: true; version: number }
  | { ok: false; reason: "invalid"; issues: { path: string; message: string }[] }
  | { ok: false; reason: "conflict"; latest: Saved }
  | { ok: false; reason: "denied" | "failed"; message: string };

/**
 * Publish: writes content/live with the next version number, plus a copy in contentHistory, in one
 * batch. The rules accept only version = current + 1, so if someone else saved first this fails
 * and nothing is overwritten.
 */
export async function publish(content: SiteContent, baseVersion: number, user: User): Promise<SaveResult> {
  const parsed = contentSchema.safeParse(content);
  if (!parsed.success) {
    return { ok: false, reason: "invalid", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) };
  }
  const version = baseVersion + 1;
  const record = { json: JSON.stringify(parsed.data), version, updatedAt: serverTimestamp(), updatedBy: user.email ?? "" };
  const batch = writeBatch(websiteDb());
  batch.set(liveRef(), record);
  batch.set(doc(collection(websiteDb(), "contentHistory")), record);
  try {
    await batch.commit();
    return { ok: true, version };
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "permission-denied") {
      const latest = await loadLive().catch(() => null);
      if (latest && latest.version !== baseVersion) return { ok: false, reason: "conflict", latest };
      return { ok: false, reason: "denied", message: "Your account isn't allowed to publish. Ask the site owner to add it to the admin list." };
    }
    return { ok: false, reason: "failed", message: err instanceof Error ? err.message : String(err) };
  }
}

export type HistoryEntry = Saved & { id: string };

export async function loadHistory(count = 25): Promise<HistoryEntry[]> {
  const snap = await getDocs(query(collection(websiteDb(), "contentHistory"), orderBy("version", "desc"), limit(count)));
  return snap.docs.map((d) => ({ id: d.id, ...fromStored(d.data() as StoredDoc) }));
}

export type Enquiry = Record<string, string> & { id: string; submittedAt: string };
export type EnquiryPage = { rows: Enquiry[]; cursor: DocumentSnapshot | null };

export async function loadEnquiries(cursor: DocumentSnapshot | null, count = 50): Promise<EnquiryPage> {
  const base = [orderBy("submittedAt", "desc"), limit(count)] as const;
  const q = cursor
    ? query(collection(websiteDb(), "enquiries"), orderBy("submittedAt", "desc"), startAfter(cursor), limit(count))
    : query(collection(websiteDb(), "enquiries"), ...base);
  const snap = await getDocs(q);
  const rows = snap.docs.map((d) => {
    const data = d.data();
    const out: Enquiry = { id: d.id, submittedAt: "" };
    for (const [k, v] of Object.entries(data)) {
      out[k] = k === "submittedAt" && v && typeof (v as Timestamp).toDate === "function" ? (v as Timestamp).toDate().toISOString() : String(v ?? "");
    }
    return out;
  });
  return { rows, cursor: snap.docs.length === count ? snap.docs[snap.docs.length - 1]! : null };
}

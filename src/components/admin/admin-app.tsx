"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { LoaderCircle, LogOut } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Centered, Editor } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { adminAuth, isAdmin, sendSetPasswordEmail, sendVerificationEmail, signInWithPassword, signOutAdmin } from "@/lib/admin";

type AuthState =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "checking"; user: User }
  | { kind: "not-allowed"; user: User }
  | { kind: "admin"; user: User };

/** Sign-in gate for /admin. The allow-list check here only picks the screen; firestore.rules enforce it. */
export function AdminApp() {
  const [auth, setAuth] = useState<AuthState>({ kind: "loading" });

  /** Picks the screen for a signed-in user: the editor only for a confirmed admin. */
  async function check(user: User) {
    setAuth({ kind: "checking", user });
    setAuth((await isAdmin(user)) ? { kind: "admin", user } : { kind: "not-allowed", user });
  }

  useEffect(
    () =>
      onAuthStateChanged(adminAuth(), (user) => {
        if (!user) return setAuth({ kind: "signed-out" });
        void check(user);
      }),
    [],
  );

  const user = "user" in auth ? auth.user : null;

  return (
    <div className="min-h-dvh bg-ui-bg-subtle">
      <header className="sticky top-0 z-20 hairline-b border-ui-border-base bg-ui-bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-3">
            <Logo eager variant="light" className="w-24" />
            <span className="txt-compact-small-plus text-ui-fg-subtle">Website admin</span>
          </div>
          {user ? (
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden truncate txt-compact-small text-ui-fg-subtle sm:inline">{user.email}</span>
              <Button size="small" variant="transparent" onClick={() => void signOutAdmin()}>
                <LogOut aria-hidden />
                Sign out
              </Button>
            </div>
          ) : null}
        </div>
      </header>
      <main className="pt-6">
        {auth.kind === "loading" || auth.kind === "checking" ? (
          <Centered>
            <LoaderCircle aria-label="Loading" className="size-6 animate-spin text-ui-fg-muted" />
          </Centered>
        ) : auth.kind === "signed-out" ? (
          <Centered>
            <h1 className="h1-core text-ui-fg-base">Sign in to edit the website</h1>
            <p className="max-w-md txt-small text-ui-fg-subtle">Use an account that has been added to the admin list.</p>
            <div className="flex w-full max-w-sm flex-col gap-5 text-left">
              <PasswordSignIn />
            </div>
          </Centered>
        ) : auth.kind === "not-allowed" ? (
          <Centered>
            {auth.user.emailVerified ? (
              <>
                <h1 className="h1-core text-ui-fg-base">This account can&apos;t edit the website</h1>
                <p className="max-w-md txt-small text-ui-fg-subtle">
                  {auth.user.email} isn&apos;t on the admin list. Ask the site owner to add it, then sign in again.
                </p>
              </>
            ) : (
              <>
                <h1 className="h1-core text-ui-fg-base">Confirm your email address first</h1>
                <p className="max-w-md txt-small text-ui-fg-subtle">
                  {auth.user.email} hasn&apos;t been confirmed yet. Open the link in the email we send you, then sign in again.
                  Setting your password with the &ldquo;Set or reset password&rdquo; link also confirms it.
                </p>
                <SendVerification user={auth.user} onConfirmed={() => void check(auth.user)} />
              </>
            )}
            <Button variant="secondary" onClick={() => void signOutAdmin()}>
              Use another account
            </Button>
          </Centered>
        ) : (
          <Editor user={auth.user} />
        )}
      </main>
    </div>
  );
}

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-password": "Enter your password.",
  "auth/user-disabled": "This account has been turned off. Ask the site owner.",
  "auth/too-many-requests": "Firebase has paused this for a while after too many attempts. Wait about 30 minutes, then try once.",
  "auth/quota-exceeded": "Firebase's daily email limit for this project has been reached. Try again tomorrow.",
  "auth/operation-not-allowed": "Email and password sign-in isn't turned on (Firebase console → Authentication → Sign-in method).",
  "auth/configuration-not-found": "Sign-in isn't set up for this site yet (Firebase console → Authentication → Get started).",
  "auth/unauthorized-continue-uri": "This site's address isn't in Firebase's authorized domains (Authentication → Settings → Authorized domains).",
  "auth/invalid-continue-uri": "This site's address isn't in Firebase's authorized domains (Authentication → Settings → Authorized domains).",
  "auth/user-token-expired": "Your sign-in has expired. Sign out and sign in again.",
  "auth/requires-recent-login": "Your sign-in has expired. Sign out and sign in again.",
  "auth/network-request-failed": "No connection, or a browser extension blocked the request. Check your internet and try again.",
};

/**
 * A readable message for a Firebase Auth error, always ending with Firebase's own code so a
 * failure can be looked up. The full error also goes to the browser console.
 */
function authErrorMessage(err: unknown, fallback: string) {
  console.error("[admin] auth error", err);
  const code = (err as { code?: string }).code ?? "";
  const text = AUTH_ERRORS[code] ?? fallback;
  return code ? `${text} (${code})` : text;
}

/** Email and password sign-in, with a link that emails a set-password link to the typed address. */
function PasswordSignIn() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await signInWithPassword(email, password);
    } catch (err) {
      setMessage({ kind: "error", text: authErrorMessage(err, "Sign-in failed.") });
      setBusy(false);
    }
  }

  async function onSetPassword() {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setMessage({ kind: "error", text: "Type your email address above first, then press Set or reset password." });
      return;
    }
    setMessage(null);
    try {
      await sendSetPasswordEmail(email);
      setMessage({
        kind: "info",
        text: `If ${email.trim()} has an admin account, a link to set your password is on its way. Check your inbox and spam folder.`,
      });
    } catch (err) {
      setMessage({ kind: "error", text: authErrorMessage(err, "Couldn't send the email.") });
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-email`} className="txt-compact-small-plus text-ui-fg-base">
          Email
        </label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={cn(fieldClass, "h-10")}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-password`} className="txt-compact-small-plus text-ui-fg-base">
          Password
        </label>
        <input
          id={`${id}-password`}
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={cn(fieldClass, "h-10")}
        />
      </div>
      <Button type="submit" size="large" disabled={busy}>
        {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        Sign in
      </Button>
      <button type="button" onClick={() => void onSetPassword()} className="self-start txt-compact-small-plus text-ui-fg-interactive hover:underline">
        Set or reset password
      </button>
      {message ? (
        <p role={message.kind === "error" ? "alert" : "status"} className={cn("txt-small", message.kind === "error" ? "text-ui-fg-error" : "text-ui-fg-subtle")}>
          {message.text}
        </p>
      ) : null}
    </form>
  );
}

function SendVerification({ user, onConfirmed }: { user: User; onConfirmed: () => void }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    setBusy(true);
    setError("");
    try {
      await sendVerificationEmail(user);
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err, "Couldn't send the confirmation email."));
    }
    setBusy(false);
  }

  // After the link is opened in another tab: refresh the account so the new "confirmed" state
  // reaches the token the rules check, without signing out.
  async function recheck() {
    setBusy(true);
    setError("");
    try {
      await user.reload();
      if (!user.emailVerified) {
        setError("Not confirmed yet. Open the link in the email first (check Spam and Promotions), then press this again.");
      } else {
        await user.getIdToken(true);
        onConfirmed();
      }
    } catch (err) {
      setError(authErrorMessage(err, "Couldn't check your account."));
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        <Button disabled={busy || sent} onClick={() => void send()}>
          {sent ? "Email sent" : "Send confirmation email"}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => void recheck()}>
          I&apos;ve confirmed it
        </Button>
      </div>
      {sent ? <p className="max-w-md txt-small text-ui-fg-subtle">Sent to {user.email}. Check Spam and Promotions too.</p> : null}
      {error ? (
        <p role="alert" className="max-w-md txt-small text-ui-fg-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

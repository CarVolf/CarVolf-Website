"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { LoaderCircle, LogOut } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Centered, Editor } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { adminAuth, isAdmin, sendSetPasswordEmail, sendVerificationEmail, signIn, signInWithPassword, signOutAdmin } from "@/lib/admin";

type AuthState =
  | { kind: "loading" }
  | { kind: "signed-out"; error?: string }
  | { kind: "checking"; user: User }
  | { kind: "not-allowed"; user: User }
  | { kind: "admin"; user: User };

/** Sign-in gate for /admin. The allow-list check here only picks the screen; firestore.rules enforce it. */
export function AdminApp() {
  const [auth, setAuth] = useState<AuthState>({ kind: "loading" });

  useEffect(
    () =>
      onAuthStateChanged(adminAuth(), async (user) => {
        if (!user) return setAuth({ kind: "signed-out" });
        setAuth({ kind: "checking", user });
        setAuth((await isAdmin(user)) ? { kind: "admin", user } : { kind: "not-allowed", user });
      }),
    [],
  );

  async function onSignIn() {
    try {
      await signIn();
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      setAuth({
        kind: "signed-out",
        error: code === "auth/popup-blocked" ? "The sign-in window was blocked. Allow pop-ups for this site and try again." : `Sign-in failed (${code || "unknown error"}).`,
      });
    }
  }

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
              <div className="flex items-center gap-3 txt-compact-xsmall text-ui-fg-muted">
                <span className="h-px flex-1 bg-ui-border-base" />
                or
                <span className="h-px flex-1 bg-ui-border-base" />
              </div>
              <Button variant="secondary" size="large" onClick={() => void onSignIn()}>
                Sign in with Google
              </Button>
              {auth.error ? <p role="alert" className="txt-small text-ui-fg-error">{auth.error}</p> : null}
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
                <SendVerification user={auth.user} />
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

const PASSWORD_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/user-disabled": "This account has been turned off. Ask the site owner.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, or set a new password with the link below.",
  "auth/operation-not-allowed": "Email and password sign-in isn't turned on for this site yet.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
};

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
      const code = (err as { code?: string }).code ?? "";
      setMessage({ kind: "error", text: PASSWORD_ERRORS[code] ?? `Sign-in failed (${code || "unknown error"}).` });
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
      const code = (err as { code?: string }).code ?? "";
      setMessage({ kind: "error", text: PASSWORD_ERRORS[code] ?? `Couldn't send the email (${code || "unknown error"}).` });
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

function SendVerification({ user }: { user: User }) {
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        disabled={state === "sent"}
        onClick={() =>
          sendVerificationEmail(user).then(
            () => setState("sent"),
            () => setState("error"),
          )
        }
      >
        {state === "sent" ? "Email sent" : "Send confirmation email"}
      </Button>
      {state === "error" ? <p className="txt-small text-ui-fg-error">Couldn&apos;t send it. Wait a minute and try again.</p> : null}
    </div>
  );
}

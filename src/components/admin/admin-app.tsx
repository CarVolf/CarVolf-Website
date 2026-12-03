"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { LoaderCircle, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Centered, Editor } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { adminAuth, isAdmin, signIn, signOutAdmin } from "@/lib/admin";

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
            <p className="max-w-md txt-small text-ui-fg-subtle">Use the Google account that has been added to the admin list.</p>
            <Button size="large" onClick={() => void onSignIn()}>
              Sign in with Google
            </Button>
            {auth.error ? <p role="alert" className="txt-small text-ui-fg-error">{auth.error}</p> : null}
          </Centered>
        ) : auth.kind === "not-allowed" ? (
          <Centered>
            <h1 className="h1-core text-ui-fg-base">This account can&apos;t edit the website</h1>
            <p className="max-w-md txt-small text-ui-fg-subtle">
              {auth.user.email} isn&apos;t on the admin list. Ask the site owner to add it, then sign in again.
            </p>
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

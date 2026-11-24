"use client";

// Login with Google or an email magic link (no passwords).
//
// Google: Google's own button on this page (google_button.tsx), so Google's
// pop-up names this site, not <project>.supabase.co. Without the client ID
// it falls back to the redirect through Supabase.
// Email links (and the Google fallback) come back through /auth/callback.

import Link from "next/link";
import { useEffect, useState } from "react";

import { GOOGLE_BUTTON_ENABLED, GoogleButton } from "@/components/google_button";
import { SecondaryButton } from "@/components/secondary_button";
import { useAuth } from "@/lib/auth/auth_provider";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";


type Status = "idle" | "sending" | "sent" | "error";


// Where to go after logging in, e.g. /login?next=/play/luxury.
function read_next() {
  const next = new URLSearchParams(window.location.search).get("next");

  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}


function callback_url() {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(read_next())}`;
}


export function LoginForm() {
  const { t } = useLanguage();
  const { configured, user } = useAuth();
  const [email, set_email] = useState("");
  const [status, set_status] = useState<Status>("idle");


  // Coming back from a failed login (/login?error=1).
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (new URLSearchParams(window.location.search).has("error")) {
        set_status("error");
      }
    });

    return () => cancelAnimationFrame(frame);
  }, []);


  // Already logged in: go where they were heading.
  useEffect(() => {
    if (user) {
      window.location.replace(read_next());
    }
  }, [user]);


  // Fallback when the Google button isn't set up.
  async function login_with_google() {
    const { error } = await create_client().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback_url() },
    });

    if (error) {
      set_status("error");
    }
  }


  async function login_with_email(event: React.FormEvent) {
    event.preventDefault();
    set_status("sending");

    const { error } = await create_client().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callback_url() },
    });

    set_status(error ? "error" : "sent");
  }


  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col border border-blood bg-bone/85 px-8 py-12 text-blood backdrop-blur-sm">
        <h1 className="text-center font-display font-light text-5xl">{t.login_title}</h1>

        <p className="mt-4 text-center font-light leading-relaxed">{t.login_text}</p>


        {!configured && (
          <p className="mt-8 text-center font-light">{t.login_unavailable}</p>
        )}


        {configured && status === "sent" && (
          <p role="status" className="mt-8 text-center font-light">{t.login_sent}</p>
        )}


        {configured && status !== "sent" && (
          <div className="mt-8 flex flex-col gap-4">
            {GOOGLE_BUTTON_ENABLED ? (
              <GoogleButton on_error={() => set_status("error")} />
            ) : (
              <SecondaryButton className="w-full" onClick={login_with_google}>
                {t.login_google}
              </SecondaryButton>
            )}

            <p className="flex items-center gap-4 text-sm uppercase tracking-[0.3em] font-light">
              <span className="h-px flex-1 bg-blood/40" />
              {t.login_or}
              <span className="h-px flex-1 bg-blood/40" />
            </p>

            <form onSubmit={login_with_email} className="flex flex-col gap-3">
              <label htmlFor="email" className="text-sm uppercase tracking-[0.2em] font-light">
                {t.login_email}
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => set_email(event.target.value)}
                className="border border-blood bg-bone px-4 py-3 text-lg font-light text-blood outline-none focus:outline-2 focus:outline-blood"
              />

              <SecondaryButton type="submit" className="w-full" disabled={status === "sending"}>
                {t.login_email_button}
              </SecondaryButton>
            </form>

            {status === "error" && (
              <p role="alert" className="text-center font-light">{t.login_error}</p>
            )}
          </div>
        )}


        <p className="mt-8 text-center text-sm font-light">
          {t.login_agree}{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            {t.login_privacy_link}
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

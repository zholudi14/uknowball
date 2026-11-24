"use client";

// "Continue with Google" using Google's own sign-in button (Google Identity
// Services). The login happens on this site, so Google's pop-up names this
// site instead of <project>.supabase.co. Once the app's branding is verified
// in Google Cloud, it shows "uknowball" and the logo.
//
// Google gives an ID token, which Supabase turns into a session
// (signInWithIdToken). The auth provider then sees the new user.
//
// The button is drawn by Google (their branding rules), so it doesn't follow
// the site's own button style. Without NEXT_PUBLIC_GOOGLE_CLIENT_ID the login
// page uses the old redirect through Supabase instead.

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

import type { Language } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";


const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export const GOOGLE_BUTTON_ENABLED = Boolean(CLIENT_ID);


// Button text language, set both on the script and on the button
// (Google's guide asks for both). The script's language wins and can't change
// after loading, so the script waits until the saved site language is known.
const GOOGLE_LOCALES: Record<Language, string> = {
  en: "en_US",
  ru: "ru_RU",
};


type GoogleId = {
  initialize: (options: Record<string, unknown>) => void;
  renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}


// A random value Google puts into the token (hashed) and Supabase checks
// (raw), so a stolen token can't be replayed.
async function make_nonce(): Promise<{ raw: string; hashed: string }> {
  const raw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

  return { raw, hashed };
}


export function GoogleButton({ on_error }: { on_error: () => void }) {
  const { language, ready } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const error_callback = useRef(on_error);

  const [loaded, set_loaded] = useState(() => typeof window !== "undefined" && Boolean(window.google?.accounts?.id));


  useEffect(() => {
    error_callback.current = on_error;
  });


  useEffect(() => {
    const google_id = window.google?.accounts?.id;
    const element = box.current;

    if (!CLIENT_ID || !loaded || !google_id || !element) {
      return;
    }

    let cancelled = false;


    make_nonce().then(({ raw, hashed }) => {
      if (cancelled) {
        return;
      }

      google_id.initialize({
        client_id: CLIENT_ID,
        nonce: hashed,
        ux_mode: "popup",
        callback: async ({ credential }: { credential: string }) => {
          const { error } = await create_client().auth.signInWithIdToken({
            provider: "google",
            token: credential,
            nonce: raw,
          });

          if (error) {
            error_callback.current();
          }
        },
      });

      // Google's button is at most 400px wide.
      google_id.renderButton(element, {
        type: "standard",
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        logo_alignment: "center",
        width: Math.min(400, element.clientWidth),
        locale: GOOGLE_LOCALES[language],
      });
    });


    return () => {
      cancelled = true;
      element.replaceChildren();
    };
  }, [loaded, language]);


  return (
    <>
      {ready && (
        <Script
          src={`https://accounts.google.com/gsi/client?hl=${GOOGLE_LOCALES[language]}`}
          strategy="afterInteractive"
          onReady={() => set_loaded(true)}
        />
      )}

      <div ref={box} className="flex min-h-11 w-full justify-center" />
    </>
  );
}

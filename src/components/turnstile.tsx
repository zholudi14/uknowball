"use client";

// Cloudflare Turnstile anti-spam widget. Calls on_token with a fresh token
// (or null when it expires). Renders nothing without NEXT_PUBLIC_TURNSTILE_SITE_KEY.

import Script from "next/script";
import { useEffect, useRef, useState } from "react";


const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export const TURNSTILE_ENABLED = Boolean(SITE_KEY);


type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}


// Bump reset_key to get a new token (each token works only once).
export function Turnstile({ on_token, reset_key }: {
  on_token: (token: string | null) => void;
  reset_key: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callback = useRef(on_token);

  const [loaded, set_loaded] = useState(() => typeof window !== "undefined" && Boolean(window.turnstile));


  useEffect(() => {
    callback.current = on_token;
  });


  useEffect(() => {
    if (!SITE_KEY || !loaded || !box.current || !window.turnstile) {
      return;
    }

    const id = window.turnstile.render(box.current, {
      sitekey: SITE_KEY,
      theme: "light",
      callback: (token: string) => callback.current(token),
      "expired-callback": () => callback.current(null),
      "error-callback": () => callback.current(null),
    });

    widget.current = id;

    return () => {
      window.turnstile?.remove(id);
      widget.current = null;
    };
  }, [loaded]);


  useEffect(() => {
    if (reset_key > 0 && widget.current && window.turnstile) {
      callback.current(null);
      window.turnstile.reset(widget.current);
    }
  }, [reset_key]);


  if (!SITE_KEY) {
    return null;
  }


  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => set_loaded(true)}
      />

      <div ref={box} className="min-h-16" />
    </>
  );
}

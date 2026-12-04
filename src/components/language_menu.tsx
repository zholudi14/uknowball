"use client";

// Small language dropdown: globe, language code and a thin arrow.
// Closes on choosing, tapping outside, or pressing Escape.

import { useCallback, useRef, useState } from "react";

import { LANGUAGES } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";
import { useDismiss } from "@/lib/use_dismiss";


export function LanguageMenu() {
  const { language, set_language, t } = useLanguage();
  const [open, set_open] = useState(false);
  const menu_ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => set_open(false), []);

  useDismiss(menu_ref, open, close);


  return (
    <div ref={menu_ref} className="relative">
      <button
        type="button"
        aria-label={t.language}
        aria-haspopup="menu"
        aria-expanded={open}
        className="
          flex items-center gap-1.5 py-2 cursor-pointer
          text-sm font-light uppercase text-blood
          hover:underline underline-offset-8 decoration-blood decoration-1
        "
        onClick={() => set_open((value) => !value)}
      >
        <GlobeIcon />

        {language}

        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          className={`size-3 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
        </svg>
      </button>


      {open && (
        <ul
          role="menu"
          className="absolute right-0 top-full mt-3 min-w-40 border border-blood bg-bone py-1 z-30"
        >
          {LANGUAGES.map((item) => {
            const active = item.code === language;

            return (
              <li key={item.code} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  className={`
                    flex w-full items-center justify-between gap-4 px-4 py-2
                    text-left text-blood font-thin cursor-pointer
                    hover:bg-blood hover:text-bone
                    ${active ? "font-normal" : ""}
                  `}
                  onClick={() => {
                    set_language(item.code);
                    set_open(false);
                  }}
                >
                  {item.label}

                  {active && <span aria-hidden="true">—</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}


function GlobeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
      className="size-4"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 3.75 5.5 3.75 9S14.5 18.5 12 21" />
      <path d="M12 3c-2.5 2.5-3.75 5.5-3.75 9S9.5 18.5 12 21" />
    </svg>
  );
}

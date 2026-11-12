"use client";

// Globe button that opens a small list of languages.
// Closes on choosing, clicking outside, or pressing Escape.

import { useEffect, useRef, useState } from "react";

import { SecondaryButton } from "@/components/secondary_button";
import { LANGUAGES } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";


export function LanguageMenu() {
  const { language, set_language, t } = useLanguage();
  const [open, set_open] = useState(false);
  const menu_ref = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (!open) {
      return;
    }

    function on_click(event: MouseEvent) {
      if (!menu_ref.current?.contains(event.target as Node)) {
        set_open(false);
      }
    }

    function on_key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        set_open(false);
      }
    }

    document.addEventListener("mousedown", on_click);
    document.addEventListener("keydown", on_key);

    return () => {
      document.removeEventListener("mousedown", on_click);
      document.removeEventListener("keydown", on_key);
    };
  }, [open]);


  return (
    <div ref={menu_ref} className="relative">
      <SecondaryButton
        aria-label={t.language}
        aria-haspopup="menu"
        aria-expanded={open}
        className="px-3 flex items-center gap-2"
        onClick={() => set_open((value) => !value)}
      >
        <GlobeIcon />

        <span className="text-base uppercase">{language}</span>
      </SecondaryButton>


      {open && (
        <ul
          role="menu"
          className="absolute right-0 top-full mt-3 min-w-44 border border-blood bg-bone py-1 z-30"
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
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 3.75 5.5 3.75 9S14.5 18.5 12 21" />
      <path d="M12 3c-2.5 2.5-3.75 5.5-3.75 9S9.5 18.5 12 21" />
    </svg>
  );
}

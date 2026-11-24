"use client";

// Keeps the chosen language for the whole site and remembers it
// in the browser (localStorage), so it survives a page reload.

import { createContext, useContext, useEffect, useState } from "react";

import { DICTIONARY, LANGUAGES, type Dictionary, type Language } from "./dictionary";


const STORAGE_KEY = "uknowball_language";


type LanguageContextValue = {
  language: Language;

  // True once the saved language has been read (first frame in the browser).
  ready: boolean;

  set_language: (language: Language) => void;
  t: Dictionary;
};


const LanguageContext = createContext<LanguageContextValue | null>(null);


function is_language(value: string | null): value is Language {
  return LANGUAGES.some((item) => item.code === value);
}


export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, set_language_state] = useState<Language>("en");
  const [ready, set_ready] = useState(false);


  // Load the saved language once, in the browser.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (is_language(saved)) {
          set_language_state(saved);
        }
      } catch {
        // Storage blocked (private mode etc.): stay on English.
      }

      set_ready(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);


  // Keep <html lang="..."> in sync for screen readers and search engines.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);


  function set_language(next: Language) {
    set_language_state(next);

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not saved, but the switch still works for this visit.
    }
  }


  return (
    <LanguageContext.Provider value={{ language, ready, set_language, t: DICTIONARY[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}


export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }

  return context;
}

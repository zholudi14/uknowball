"use client";

// Site footer with the photo credits link (needed for CC BY / CC BY-SA photos),
// the privacy policy and the upload terms.

import Link from "next/link";

import { useLanguage } from "@/lib/i18n/language_provider";


export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer
      id="credits"
      className="mt-auto flex flex-col items-center gap-2 border-t border-blood/30 px-6 py-10 text-center text-sm font-light text-blood sm:flex-row sm:justify-between"
    >
      <p>
        {t.footer_photos}{" "}
        <a
          href="/images/test/credits.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 decoration-1 hover:decoration-2"
        >
          {t.footer_credits}
        </a>
        {" · "}
        <Link href="/privacy" className="underline underline-offset-4 decoration-1 hover:decoration-2">
          {t.footer_privacy}
        </Link>
        {" · "}
        <Link href="/terms" className="underline underline-offset-4 decoration-1 hover:decoration-2">
          {t.footer_terms}
        </Link>
      </p>

      <p className="font-display font-light text-xl">uknowball</p>
    </footer>
  );
}

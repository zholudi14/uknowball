"use client";

// Three-line menu button with every page link and the account link.
// Same on phone and desktop. On phones the list spans the full width under
// the header, on wider screens it is a box under the button.
// Closes on choosing a link, tapping outside, or pressing Escape.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import { useAuth } from "@/lib/auth/auth_provider";
import { useLanguage } from "@/lib/i18n/language_provider";
import { useDismiss } from "@/lib/use_dismiss";


const ITEM = `
  flex w-full items-center justify-between gap-4 px-5 py-3
  text-lg text-blood font-thin
  hover:bg-blood hover:text-bone
  focus-visible:bg-blood focus-visible:text-bone focus-visible:outline-none
`;


export function NavMenu() {
  const { t } = useLanguage();
  const { configured, loading, profile } = useAuth();
  const pathname = usePathname();

  const [open, set_open] = useState(false);
  const menu_ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => set_open(false), []);

  useDismiss(menu_ref, open, close);


  const links = [
    { href: "/#modes", label: t.nav_modes },
    { href: "/#how", label: t.nav_how },
    { href: "/leaderboard", label: t.nav_leaderboard },
    { href: "/upload", label: t.nav_upload },
    ...(profile?.is_admin ? [{ href: "/admin", label: t.nav_admin }] : []),
  ];

  // Hidden until accounts are switched on and the login state is known.
  const show_account = configured && !loading;
  const account_href = profile ? "/profile" : "/login";


  // No "relative" here: the list is placed against the header, so on phones it can span its full width.
  return (
    <div ref={menu_ref}>
      <button
        type="button"
        aria-label={t.menu}
        aria-expanded={open}
        aria-controls="main-menu"
        className="flex size-10 items-center justify-center text-blood cursor-pointer"
        onClick={() => set_open((value) => !value)}
      >
        <BurgerIcon open={open} />
      </button>


      {open && (
        <nav
          id="main-menu"
          aria-label="Main"
          className="
            absolute top-full left-0 right-0 z-30
            sm:left-auto sm:right-13 sm:mt-2 sm:w-64
            border-y sm:border border-blood bg-bone py-1
          "
        >
          <ul>
            {show_account && (
              <li className="border-b border-blood/30 mb-1">
                <Link
                  href={account_href}
                  className={`${ITEM} justify-start! font-light`}
                  onClick={close}
                >
                  <UserIcon />

                  <span className="truncate">{profile ? profile.username : t.nav_login}</span>
                </Link>
              </li>
            )}

            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={ITEM} onClick={close}>
                  {link.label}

                  {pathname === link.href && <span aria-hidden="true">—</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}


// Three thin lines that turn into a cross while the menu is open.
function BurgerIcon({ open }: { open: boolean }) {
  const line = "absolute left-0 h-px w-full bg-current transition-transform duration-150";

  return (
    <span aria-hidden="true" className="relative block h-[13px] w-6">
      <span className={`${line} top-0 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
      <span className={`${line} top-[6px] ${open ? "scale-x-0" : ""}`} />
      <span className={`${line} bottom-0 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
    </span>
  );
}


// Thin outline of a person (head and shoulders), drawn with a 1px blood line.
function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className="size-5 shrink-0"
    >
      <circle cx="12" cy="8" r="4" vectorEffect="non-scaling-stroke" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

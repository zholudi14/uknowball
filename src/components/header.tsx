"use client";

// Site header: logo on the left, page links and the language menu on the right.
// Slim bar that sticks to the top of the screen.

import Image from "next/image";
import Link from "next/link";

import { LanguageMenu } from "@/components/language_menu";
import { useAuth } from "@/lib/auth/auth_provider";
import { useLanguage } from "@/lib/i18n/language_provider";


export function Header() {
  const { t } = useLanguage();
  const { configured, loading, profile } = useAuth();

  const links = [
    { href: "/#modes", label: t.nav_modes },
    { href: "/#how", label: t.nav_how },
    { href: "/leaderboard", label: t.nav_leaderboard },
  ];


  return (
    <header
      className="
        sticky top-0 z-20 flex items-center justify-between gap-6
        px-6 sm:px-13 py-2 bg-silver/40 backdrop-blur-md
        border-b border-blood/30
      "
    >
      <Link href="/" aria-label="uknowball home" className="shrink-0">
        <Image
          src="/images/logo.png"
          alt="uknowball"
          width={3739}
          height={1581}
          preload
          className="h-auto w-24 sm:w-28"
        />
      </Link>


      <div className="flex items-center gap-8">
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="
                    text-base font-light text-blood
                    underline-offset-8 decoration-blood decoration-1
                    hover:underline
                  "
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Account: username when logged in, otherwise "Log in". Hidden until accounts are switched on. */}
        {configured && !loading && (
          <Link
            href={profile ? "/profile" : "/login"}
            className="
              max-w-32 truncate text-base font-light text-blood
              underline underline-offset-8 decoration-blood decoration-1
              hover:decoration-2
            "
          >
            {profile ? profile.username : t.nav_login}
          </Link>
        )}

        <LanguageMenu />
      </div>
    </header>
  );
}

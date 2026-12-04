"use client";

// Site header: logo on the left, language dropdown and the menu button on the right.
// Every page link lives in the menu, so the bar fits on any screen.
// Slim bar that sticks to the top of the screen.

import Image from "next/image";
import Link from "next/link";

import { LanguageMenu } from "@/components/language_menu";
import { NavMenu } from "@/components/nav_menu";


export function Header() {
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


      <div className="flex items-center gap-4 sm:gap-6">
        <LanguageMenu />

        <NavMenu />
      </div>
    </header>
  );
}

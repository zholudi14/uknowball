import Image from "next/image";
import Link from "next/link";

import { SecondaryButton } from "@/components/secondary_button";


export function Header() {
  return (
    // Three columns: empty left | logo centered | globe on the right.
    <header className="grid grid-cols-[1fr_auto_1fr] items-center px-13 py-6">
      <Link href="/" aria-label="uknowball home" className="col-start-2">
        <Image
          src="/images/logo.png"
          alt="uknowball"
          width={3739}
          height={1581}
          preload
          className="h-21 w-auto"
        />
      </Link>

      <SecondaryButton aria-label="Change language" className="px-3 justify-self-end">
        <GlobeIcon />
      </SecondaryButton>
    </header>
  );
}


function GlobeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 3.75 5.5 3.75 9S14.5 18.5 12 21" />
      <path d="M12 3c-2.5 2.5-3.75 5.5-3.75 9S9.5 18.5 12 21" />
    </svg>
  );
}

"use client";

// Time left until the next daily set, e.g. "05:12:33". Ticks every second.
// At zero it says a new set is ready, with a link that reloads the page.

import { useEffect, useState } from "react";

import { useLanguage } from "@/lib/i18n/language_provider";


export function Countdown({ until, className = "" }: { until: string; className?: string }) {
  const { t } = useLanguage();
  const [now, set_now] = useState<number | null>(null);


  // Starts after the page loads, so the server and browser render the same.
  useEffect(() => {
    const tick = () => set_now(Date.now());

    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);

    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);


  if (now === null) {
    return <p className={className}>&nbsp;</p>;
  }


  const left = Math.max(0, Math.floor((new Date(until).getTime() - now) / 1000));

  if (left === 0) {
    return (
      <p className={className}>
        {t.daily_ready}{" "}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer underline underline-offset-4 decoration-1 hover:decoration-2"
        >
          {t.daily_reload}
        </button>
      </p>
    );
  }


  const pad = (value: number) => String(value).padStart(2, "0");
  const time = `${pad(Math.floor(left / 3600))}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;

  return (
    <p className={className}>
      {t.daily_next} <span className="tabular-nums">{time}</span>
    </p>
  );
}

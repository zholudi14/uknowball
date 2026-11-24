"use client";

// "Report this photo" under a player photo in the game (after answering).
// Players pick a reason, can suggest the right brand and add a note.
// Saved straight to public.reports: row level security only lets players
// file reports as themselves, one per photo and reason.

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth/auth_provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { create_client } from "@/lib/supabase/client";


export const REPORT_REASONS = ["wrong_brand", "brand_visible", "stolen_photo", "inappropriate", "other"] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];


export function reason_name(t: Dictionary, reason: ReportReason): string {
  return t[`report_reason_${reason}`];
}


type BrandOption = { id: number; name: string };

type FormState = "closed" | "open" | "sending" | "sent" | "duplicate" | "error";


const LABEL = "text-sm uppercase tracking-[0.2em] font-light";

const FIELD = "border border-blood bg-bone px-3 py-2 font-light text-blood outline-none focus:outline-2 focus:outline-blood";


export function ReportForm({ t, submission_id }: { t: Dictionary; submission_id: string }) {
  const { configured, user } = useAuth();

  const [state, set_state] = useState<FormState>("closed");
  const [reason, set_reason] = useState<ReportReason | "">("");
  const [brand_id, set_brand_id] = useState("");
  const [note, set_note] = useState("");
  const [brands, set_brands] = useState<BrandOption[]>([]);


  // The brand list is only needed once someone opens the form.
  useEffect(() => {
    if (state !== "open" || brands.length > 0) {
      return;
    }

    create_client()
      .from("brands")
      .select("id, name")
      .then(({ data }) => {
        const list = (data as BrandOption[] | null) ?? [];

        set_brands(list.sort((a, b) => a.name.localeCompare(b.name)));
      });
  }, [state, brands.length]);


  if (!configured) {
    return null;
  }


  if (state === "sent" || state === "duplicate") {
    return (
      <p aria-live="polite" className="text-sm font-light">
        {state === "sent" ? t.report_sent : t.report_duplicate}
      </p>
    );
  }


  if (state === "closed") {
    return (
      <button
        type="button"
        onClick={() => set_state("open")}
        className="cursor-pointer text-sm font-light underline underline-offset-4 decoration-1 hover:decoration-2"
      >
        {t.report_open}
      </button>
    );
  }


  if (!user) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(window.location.pathname)}`}
        className="text-sm font-light underline underline-offset-4 decoration-1 hover:decoration-2"
      >
        {t.report_login}
      </Link>
    );
  }


  async function send(event: React.FormEvent) {
    event.preventDefault();

    if (!reason || !user) {
      return;
    }

    set_state("sending");

    const { error } = await create_client()
      .from("reports")
      .insert({
        submission_id,
        user_id: user.id,
        reason,
        note: note.trim() || null,
        suggested_brand_id: reason === "wrong_brand" && brand_id ? Number(brand_id) : null,
      });

    // 23505 = this player already reported this photo for this reason.
    set_state(!error ? "sent" : error.code === "23505" ? "duplicate" : "error");
  }


  return (
    <form
      onSubmit={send}
      className="flex w-full flex-col gap-4 border border-blood bg-bone/85 p-5 text-blood backdrop-blur-sm"
    >
      <fieldset className="flex flex-col gap-2">
        <legend className={`${LABEL} mb-2`}>{t.report_title}</legend>

        {REPORT_REASONS.map((value) => (
          <label key={value} className="flex cursor-pointer items-center gap-3 font-light">
            <input
              type="radio"
              name="report_reason"
              value={value}
              checked={reason === value}
              onChange={() => set_reason(value)}
              className="
                size-4 shrink-0 cursor-pointer appearance-none border border-blood bg-bone
                checked:bg-blood checked:shadow-[inset_0_0_0_3px_var(--color-bone)]
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blood
              "
            />

            {reason_name(t, value)}
          </label>
        ))}
      </fieldset>


      {reason === "wrong_brand" && (
        <label className="flex flex-col gap-2">
          <span className={LABEL}>{t.report_suggest}</span>

          <span className="relative">
            <select
              value={brand_id}
              onChange={(event) => set_brand_id(event.target.value)}
              className={`${FIELD} w-full cursor-pointer appearance-none pr-10`}
            >
              <option value="">–</option>

              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>{brand.name}</option>
              ))}
            </select>

            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            >
              <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
        </label>
      )}


      <label className="flex flex-col gap-2">
        <span className={LABEL}>{t.report_note}</span>

        <textarea
          value={note}
          maxLength={500}
          rows={2}
          onChange={(event) => set_note(event.target.value)}
          className={`${FIELD} resize-y`}
        />
      </label>


      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!reason || state === "sending"}
          className="
            cursor-pointer border border-blood bg-blood px-4 py-2 font-light text-bone
            transition-colors duration-150 hover:bg-bone hover:text-blood
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          {t.report_send}
        </button>

        <button
          type="button"
          onClick={() => set_state("closed")}
          className="cursor-pointer text-sm font-light underline underline-offset-4 decoration-1 hover:decoration-2"
        >
          {t.report_cancel}
        </button>

        {state === "error" && <p aria-live="polite" className="text-sm font-light">{t.report_error}</p>}
      </div>
    </form>
  );
}

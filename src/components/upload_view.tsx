"use client";

// Upload page: a logged-in player sends a photo of a piece they own
// (brand, kind of piece, mode, optional era, terms checkbox), then sees their uploads and
// where each one is in review.
//
// The photo is shrunk in the browser first (shrink_photo.ts), the player
// covers tags and logos in the sticker editor, then /api/uploads bakes the
// stickers in with Sharp and saves it as "pending".

/* eslint-disable @next/next/no-img-element -- previews are local blob URLs
   and Supabase Storage URLs, which next/image can't optimise without extra config. */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { SecondaryButton } from "@/components/secondary_button";
import { StickerEditor } from "@/components/sticker_editor";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/turnstile";
import { TERMS_VERSION } from "@/data/legal";
import { MODE_NUMBERS, mode_name } from "@/components/mode_board";
import { useAuth } from "@/lib/auth/auth_provider";
import { CATEGORIES, category_name, type Category } from "@/lib/game/categories";
import { MODES, type Mode } from "@/lib/game/types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";
import { photo_url } from "@/lib/uploads/photo_url";
import { shrink_photo } from "@/lib/uploads/shrink_photo";
import type { Sticker } from "@/lib/uploads/stickers";
import { MIN_SIDE, type MySubmission, type SubmissionStatus, type UploadErrorCode } from "@/lib/uploads/types";


type BrandOption = { id: number; name: string };

type Photo = { blob: Blob; url: string; width: number; height: number };

type FormState = "idle" | "preparing" | "sending" | "sent" | UploadErrorCode;


const LABEL = "text-sm uppercase tracking-[0.2em] font-light";

const FIELD = `
  w-full border border-blood bg-bone px-4 py-3 text-lg font-light text-blood
  outline-none focus:outline-2 focus:outline-blood
`;


export function UploadView() {
  const { t } = useLanguage();
  const { configured, loading, user } = useAuth();

  // Bumped after each successful upload, so "Your uploads" reloads.
  const [uploads_key, set_uploads_key] = useState(0);


  if (!configured) {
    return <Centered>{t.login_unavailable}</Centered>;
  }

  if (loading) {
    return <Centered>{t.loading}</Centered>;
  }

  if (!user) {
    return (
      <Centered>
        <Link href="/login?next=/upload" className="underline underline-offset-4">
          {t.upload_login_needed}
        </Link>
      </Centered>
    );
  }


  return (
    <main className="flex flex-1 flex-col items-center gap-10 px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col border border-blood bg-bone/85 px-8 py-12 text-blood backdrop-blur-sm">
        <h1 className="font-display font-light text-5xl">{t.upload_title}</h1>

        <p className="mt-4 font-light">{t.upload_text}</p>

        <p className="mt-2 font-light opacity-70">{t.upload_rules}</p>


        <UploadForm on_uploaded={() => set_uploads_key((key) => key + 1)} />
      </div>


      <MyUploads key={uploads_key} user_id={user.id} />
    </main>
  );
}


// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

function UploadForm({ on_uploaded }: { on_uploaded: () => void }) {
  const { t } = useLanguage();

  const [brands, set_brands] = useState<BrandOption[]>([]);
  const [photo, set_photo] = useState<Photo | null>(null);
  const [stickers, set_stickers] = useState<Sticker[]>([]);
  const [brand_id, set_brand_id] = useState("");
  const [category, set_category] = useState<Category | "">("");
  const [mode, set_mode] = useState<Mode | "">("");
  const [era, set_era] = useState("");
  const [permission, set_permission] = useState(false);

  const [token, set_token] = useState<string | null>(null);
  const [turnstile_reset, set_turnstile_reset] = useState(0);

  const [state, set_state] = useState<FormState>("idle");

  const file_input = useRef<HTMLInputElement>(null);


  // Brand list for the picker (readable by everyone).
  useEffect(() => {
    create_client()
      .from("brands")
      .select("id, name")
      .then(({ data }) => {
        const list = (data as BrandOption[] | null) ?? [];

        set_brands(list.sort((a, b) => a.name.localeCompare(b.name)));
      });
  }, []);


  // Free the preview's memory when it's replaced or the page closes.
  useEffect(() => {
    return () => {
      if (photo) {
        URL.revokeObjectURL(photo.url);
      }
    };
  }, [photo]);


  async function pick_photo(file: File | undefined) {
    if (!file) {
      return;
    }

    set_state("preparing");

    try {
      const shrunk = await shrink_photo(file);

      if (Math.min(shrunk.width, shrunk.height) < MIN_SIDE) {
        set_photo(null);
        set_state("small");
        return;
      }

      set_photo({ ...shrunk, url: URL.createObjectURL(shrunk.blob) });
      set_stickers([]);
      set_state("idle");
    } catch {
      set_photo(null);
      set_state("invalid");
    }
  }


  async function submit(event: React.FormEvent) {
    event.preventDefault();

    // Same checks as the server, so most mistakes show up instantly.
    const problem: UploadErrorCode | null =
      !photo ? "photo"
      : !brand_id ? "brand"
      : !category ? "category"
      : !mode ? "mode"
      : !permission ? "permission"
      : TURNSTILE_ENABLED && !token ? "turnstile"
      : null;

    if (problem) {
      set_state(problem);
      return;
    }


    set_state("sending");

    const body = new FormData();

    body.append("photo", new File([photo!.blob], "photo.jpg", { type: "image/jpeg" }));
    body.append("brand_id", brand_id);
    body.append("category", category);
    body.append("mode", mode);
    body.append("era", era);
    body.append("permission", "yes");
    body.append("terms_version", TERMS_VERSION);
    body.append("turnstile", token ?? "");

    // Only what the server needs: kind, position, size, rotation.
    body.append("stickers", JSON.stringify(stickers.map(({ kind, x, y, w, h, rotation }) => ({ kind, x, y, w, h, rotation }))));


    try {
      const response = await fetch("/api/uploads", { method: "POST", body });

      if (response.ok) {
        set_photo(null);
        set_stickers([]);
        set_brand_id("");
        set_category("");
        set_mode("");
        set_era("");
        set_permission(false);

        if (file_input.current) {
          file_input.current.value = "";
        }

        set_state("sent");
        on_uploaded();
      } else {
        const result = (await response.json().catch(() => ({}))) as { error?: UploadErrorCode };

        set_state(result.error ?? "server");
      }
    } catch {
      set_state("server");
    }

    // Each anti-spam token works once: get a new one for the next try.
    set_turnstile_reset((n) => n + 1);
  }


  const busy = state === "preparing" || state === "sending";

  const message = form_message(t, state);


  return (
    <form onSubmit={submit} noValidate className="mt-10 flex flex-col gap-8">
      {/* Photo */}
      <div className="flex flex-col gap-3">
        <span className={LABEL}>{t.upload_photo}</span>

        <label
          className="
            flex cursor-pointer items-center justify-center border border-dashed border-blood
            px-4 py-6 font-light transition-colors duration-150
            hover:bg-blood hover:text-bone
            has-focus-visible:outline-2 has-focus-visible:outline-blood
          "
        >
          <input
            ref={file_input}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
            className="sr-only"
            disabled={busy}
            onChange={(event) => pick_photo(event.target.files?.[0])}
          />

          {state === "preparing" ? t.upload_preparing : photo ? t.upload_change : t.upload_choose}
        </label>
      </div>


      {/* Stickers over tags and logos */}
      {photo && (
        <div className="flex flex-col gap-3">
          <span className={LABEL}>{t.sticker_title}</span>

          <p className="font-light">{t.sticker_text}</p>

          <StickerEditor
            t={t}
            src={photo.url}
            width={photo.width}
            height={photo.height}
            stickers={stickers}
            on_change={set_stickers}
          />
        </div>
      )}


      {/* Brand */}
      <div className="flex flex-col gap-3">
        <label htmlFor="upload_brand" className={LABEL}>{t.upload_brand}</label>

        <div className="relative">
          <select
            id="upload_brand"
            value={brand_id}
            onChange={(event) => set_brand_id(event.target.value)}
            className={`${FIELD} cursor-pointer appearance-none pr-12`}
          >
            <option value="">{t.upload_brand_pick}</option>

            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>{brand.name}</option>
            ))}
          </select>

          {/* Thin arrow (the native one is hidden by appearance-none). */}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
          >
            <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>


      {/* Kind of piece: picks believable answer options in the game. */}
      <div className="flex flex-col gap-3">
        <label htmlFor="upload_category" className={LABEL}>{t.upload_category}</label>

        <div className="relative">
          <select
            id="upload_category"
            value={category}
            onChange={(event) => set_category(event.target.value as Category | "")}
            className={`${FIELD} cursor-pointer appearance-none pr-12`}
          >
            <option value="">{t.upload_category_pick}</option>

            {CATEGORIES.map((value) => (
              <option key={value} value={value}>{category_name(t, value)}</option>
            ))}
          </select>

          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
          >
            <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>


      {/* Mode */}
      <fieldset className="flex flex-col gap-3">
        <legend className={`${LABEL} mb-3`}>{t.upload_mode}</legend>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {MODES.map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="mode"
                value={value}
                checked={mode === value}
                onChange={() => set_mode(value)}
                className="peer sr-only"
              />

              <span
                className="
                  flex items-baseline gap-2 border border-blood px-4 py-3 font-light
                  transition-colors duration-150
                  hover:bg-blood/10
                  peer-checked:bg-blood peer-checked:text-bone
                  peer-focus-visible:outline-2 peer-focus-visible:outline-blood
                "
              >
                <span className="font-display text-xl opacity-70">{MODE_NUMBERS[value]}</span>
                {mode_name(t, value)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>


      {/* Era */}
      <div className="flex flex-col gap-3">
        <label htmlFor="upload_era" className={LABEL}>{t.upload_era}</label>

        <input
          id="upload_era"
          value={era}
          maxLength={40}
          placeholder={t.upload_era_hint}
          onChange={(event) => set_era(event.target.value)}
          className={`${FIELD} placeholder:text-blood/50`}
        />
      </div>


      {/* Terms */}
      <label className="flex cursor-pointer items-start gap-3 font-light">
        <input
          type="checkbox"
          checked={permission}
          onChange={(event) => set_permission(event.target.checked)}
          className="
            mt-1 size-4 shrink-0 cursor-pointer appearance-none border border-blood bg-bone
            checked:bg-blood checked:shadow-[inset_0_0_0_3px_var(--color-bone)]
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blood
          "
        />

        <span>
          {t.upload_permission}{" "}
          <Link
            href="/terms"
            target="_blank"
            className="underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.upload_terms_link}
          </Link>
          .
        </span>
      </label>


      <Turnstile on_token={set_token} reset_key={turnstile_reset} />


      <div className="flex flex-col items-start gap-3">
        <SecondaryButton type="submit" disabled={busy}>
          {state === "sending" ? t.upload_sending : t.upload_submit}
        </SecondaryButton>

        <p aria-live="polite" className="min-h-6 text-sm font-light">{message}</p>
      </div>
    </form>
  );
}


function form_message(t: Dictionary, state: FormState): string {
  const messages: Record<FormState, string> = {
    idle: "",
    preparing: "",
    sending: "",
    sent: t.upload_sent,
    unavailable: t.upload_error_unavailable,
    login: t.upload_login_needed,
    turnstile: t.upload_error_turnstile,
    photo: t.upload_error_photo,
    invalid: t.upload_error_invalid,
    small: t.upload_error_small,
    brand: t.upload_error_brand,
    category: t.upload_error_category,
    mode: t.upload_error_mode,
    stickers: t.upload_error_stickers,
    permission: t.upload_error_permission,
    terms: t.upload_error_terms,
    too_many: t.upload_error_too_many,
    server: t.upload_error_server,
  };

  return messages[state];
}


// ---------------------------------------------------------------------------
// The player's own uploads (row level security only returns their rows)
// ---------------------------------------------------------------------------

function MyUploads({ user_id }: { user_id: string }) {
  const { t } = useLanguage();
  const [rows, set_rows] = useState<MySubmission[] | null>(null);


  const load = useCallback(async () => {
    const { data } = await create_client()
      .from("submissions")
      .select("id, image_path, status, era, created_at, brands(name)")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(30);

    set_rows((data as MySubmission[] | null) ?? []);
  }, [user_id]);


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading data on mount
    load();
  }, [load]);


  if (rows === null) {
    return null;
  }


  const status_label: Record<SubmissionStatus, string> = {
    pending: t.upload_status_pending,
    approved: t.upload_status_approved,
    rejected: t.upload_status_rejected,
    removed: t.upload_status_removed,
  };


  return (
    <section className="flex w-full max-w-2xl flex-col border border-blood bg-bone/85 px-8 py-10 text-blood backdrop-blur-sm">
      <h2 className="font-display font-light text-3xl">{t.upload_mine}</h2>

      {rows.length === 0 && <p className="mt-4 font-light">{t.upload_none}</p>}

      {rows.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-2">
              <img
                src={photo_url(row.image_path)}
                alt=""
                loading="lazy"
                className="aspect-[3/4] w-full border border-blood object-cover"
              />

              <div className="text-sm font-light">
                <p className="truncate">{row.brands?.name}{row.era ? `, ${row.era}` : ""}</p>

                <p className={`uppercase tracking-[0.15em] text-xs ${row.status === "approved" ? "" : "opacity-70"}`}>
                  {status_label[row.status]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}


function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 text-blood font-light">
      {children}
    </main>
  );
}

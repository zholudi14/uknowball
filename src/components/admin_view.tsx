"use client";

// Admin review page: approve or reject uploaded photos, fix their brand,
// kind of piece or mode, and take approved photos back out of the game.
//
// Runs with the admin's own login. The database does the real checks:
// only admins can read other players' submissions (row level security),
// and status changes go through review_submission(), which refuses non-admins.

/* eslint-disable @next/next/no-img-element -- photos come from Supabase Storage. */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ReportsList } from "@/components/admin_reports";
import { BrandPicker, split_brands, type BrandOption } from "@/components/brand_picker";
import { MODE_NUMBERS, mode_name } from "@/components/mode_board";
import { useAuth } from "@/lib/auth/auth_provider";
import { CATEGORIES, category_name, type Category } from "@/lib/game/categories";
import { MODES, type Mode } from "@/lib/game/types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";
import { photo_url } from "@/lib/uploads/photo_url";
import { collab_name, type SubmissionStatus } from "@/lib/uploads/types";
import type { Moderation } from "@/lib/uploads/vision";


export type { BrandOption };


export type AdminSubmission = {
  id: string;
  image_path: string;
  width: number | null;
  height: number | null;
  status: SubmissionStatus;
  mode: Mode | null;
  category: Category | null;
  era: string | null;
  text_detected: boolean | null;
  moderation: Moderation | null;
  terms_version: string;
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  collab_brand_ids: number[];
  brand: BrandOption | null;
  uploader: { username: string } | null;
};


const TABS: SubmissionStatus[] = ["pending", "approved", "rejected", "removed"];

// The four submission tabs, plus open reports from players.
type Tab = SubmissionStatus | "reports";

const PAGE_SIZE = 30;


// Two links to profiles (uploader, reviewer), so the uploader one is named.
const COLUMNS = `
  id, image_path, width, height, status, mode, category, era, text_detected, moderation,
  terms_version, review_note, reviewed_at, created_at, collab_brand_ids,
  brand:brands(id, name),
  uploader:profiles!user_id(username)
`;


export function AdminView() {
  const { t } = useLanguage();
  const { configured, loading, user, profile } = useAuth();


  if (!configured) {
    return <Centered>{t.login_unavailable}</Centered>;
  }

  if (loading) {
    return <Centered>{t.loading}</Centered>;
  }

  if (!user) {
    return (
      <Centered>
        <Link href="/login?next=/admin" className="underline underline-offset-4">
          {t.admin_login}
        </Link>
      </Centered>
    );
  }

  if (!profile?.is_admin) {
    return <Centered>{t.admin_only}</Centered>;
  }


  return <ReviewQueue />;
}


// ---------------------------------------------------------------------------
// Tabs + list
// ---------------------------------------------------------------------------

function ReviewQueue() {
  const { t } = useLanguage();

  const [tab, set_tab] = useState<Tab>("pending");
  const [rows, set_rows] = useState<AdminSubmission[] | null>(null);
  const [counts, set_counts] = useState<Partial<Record<Tab, number>>>({});
  const [brands, set_brands] = useState<BrandOption[]>([]);


  const load_counts = useCallback(async () => {
    const supabase = create_client();

    const [results, reports] = await Promise.all([
      Promise.all(
        TABS.map((status) =>
          supabase
            .from("submissions")
            .select("id", { count: "exact", head: true })
            .eq("status", status),
        ),
      ),

      supabase
        .from("reports")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
    ]);

    set_counts({
      ...Object.fromEntries(TABS.map((status, i) => [status, results[i].count ?? 0])),
      reports: reports.count ?? 0,
    });
  }, []);


  const load_rows = useCallback(async (status: SubmissionStatus) => {
    const { data } = await create_client()
      .from("submissions")
      .select(COLUMNS)
      .eq("status", status)
      // The queue is first come, first served; the other tabs show the latest first.
      .order("created_at", { ascending: status === "pending" })
      .limit(PAGE_SIZE);

    set_rows((data as unknown as AdminSubmission[] | null) ?? []);
  }, []);


  useEffect(() => {
    create_client()
      .from("brands")
      .select("id, name")
      .then(({ data }) => {
        const list = (data as BrandOption[] | null) ?? [];

        set_brands(list.sort((a, b) => a.name.localeCompare(b.name)));
      });

    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading data on mount
    load_counts();
  }, [load_counts]);


  useEffect(() => {
    if (tab !== "reports") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- loading data when the tab changes
      load_rows(tab);
    }
  }, [tab, load_rows]);


  // After a review: drop the card if it moved to another tab, refresh counts.
  function on_reviewed(updated: AdminSubmission) {
    set_rows((current) =>
      (current ?? []).flatMap((row) => {
        if (row.id !== updated.id) {
          return [row];
        }

        return updated.status === tab ? [updated] : [];
      }),
    );

    load_counts();
  }


  const tab_label: Record<Tab, string> = {
    pending: t.admin_tab_pending,
    approved: t.admin_tab_approved,
    rejected: t.admin_tab_rejected,
    removed: t.admin_tab_removed,
    reports: t.admin_tab_reports,
  };


  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="flex w-full max-w-5xl flex-col gap-8 text-blood">
        <h1 className="font-display font-light text-5xl">{t.admin_title}</h1>


        <div role="tablist" className="flex flex-wrap gap-2">
          {[...TABS, "reports" as const].map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={status === tab}
              onClick={() => {
                set_rows(null);
                set_tab(status);
              }}
              className={`
                cursor-pointer border border-blood px-4 py-2 font-light
                transition-colors duration-150
                ${status === tab ? "bg-blood text-bone" : "bg-bone/60 hover:bg-bone"}
              `}
            >
              {tab_label[status]}
              {counts[status] !== undefined && <span className="ml-2 opacity-70">{counts[status]}</span>}
            </button>
          ))}
        </div>


        {tab === "reports" && <ReportsList brands={brands} on_change={load_counts} />}

        {tab !== "reports" && (
          <>
            {rows === null && <p className="font-light">{t.loading}</p>}

            {rows?.length === 0 && <p className="font-light">{t.admin_empty}</p>}

            {rows?.map((row) => (
              <ReviewCard key={row.id} row={row} brands={brands} on_reviewed={on_reviewed} />
            ))}
          </>
        )}
      </div>
    </main>
  );
}


// ---------------------------------------------------------------------------
// One submission
// ---------------------------------------------------------------------------

type CardState = "idle" | "busy" | "saved" | "mode" | "category" | "error";


function ReviewCard({ row, brands, on_reviewed }: {
  row: AdminSubmission;
  brands: BrandOption[];
  on_reviewed: (updated: AdminSubmission) => void;
}) {
  const { t, language } = useLanguage();

  // Main brand first, then collab brands.
  const [brand_ids, set_brand_ids] = useState<string[]>([
    row.brand ? String(row.brand.id) : "",
    ...(row.collab_brand_ids ?? []).map(String),
  ]);
  const [mode, set_mode] = useState<Mode | "">(row.mode ?? "");
  const [category, set_category] = useState<Category | "">(row.category ?? "");
  const [note, set_note] = useState(row.review_note ?? "");
  const [state, set_state] = useState<CardState>("idle");


  async function review(status: SubmissionStatus) {
    // A photo in the game needs a mode (the database checks this too)
    // and a kind of piece (picks its answer options).
    if (status === "approved" && !mode) {
      set_state("mode");
      return;
    }

    if (status === "approved" && !category) {
      set_state("category");
      return;
    }

    set_state("busy");

    const { main: brand_id, collab } = split_brands(brand_ids);

    const { data, error } = await create_client().rpc("review_submission", {
      p_id: row.id,
      p_status: status,
      p_mode: mode || null,
      p_brand_id: brand_id ? Number(brand_id) : null,
      p_note: note.trim() || null,
      p_category: category || null,
      p_collab_brand_ids: brand_id ? collab : null,
    });

    if (error || !data) {
      set_state("error");
      return;
    }

    const brand = brands.find((option) => option.id === data.brand_id) ?? row.brand;

    set_state("saved");
    on_reviewed({ ...row, ...data, brand });
  }


  // Which buttons each tab gets.
  const actions: { status: SubmissionStatus; label: string; main?: boolean }[] = {
    pending: [
      { status: "approved" as const, label: t.admin_approve, main: true },
      { status: "rejected" as const, label: t.admin_reject },
    ],
    approved: [
      { status: "approved" as const, label: t.admin_save, main: true },
      { status: "removed" as const, label: t.admin_remove },
    ],
    rejected: [{ status: "approved" as const, label: t.admin_approve, main: true }],
    removed: [{ status: "approved" as const, label: t.admin_approve, main: true }],
  }[row.status];


  const date = (value: string) =>
    new Date(value).toLocaleDateString(language, { day: "numeric", month: "short", year: "numeric" });

  const busy = state === "busy";

  const message = {
    idle: "",
    busy: "",
    saved: t.admin_saved,
    mode: t.admin_mode_needed,
    category: t.admin_category_needed,
    error: t.admin_error,
  }[state];

  const url = photo_url(row.image_path);


  return (
    <article className="grid gap-6 border border-blood bg-bone/85 p-6 backdrop-blur-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Photo */}
      <a href={url} target="_blank" rel="noreferrer" aria-label={t.admin_open} className="block self-start">
        <img
          src={url}
          alt=""
          width={row.width ?? undefined}
          height={row.height ?? undefined}
          className="max-h-[70vh] w-full border border-blood bg-blood/5 object-contain"
        />
      </a>


      {/* Details and decision */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 font-light">
          <p className="font-display text-3xl">
            {collab_name(
              row.brand?.name ?? "?",
              (row.collab_brand_ids ?? []).map((id) => brands.find((brand) => brand.id === id)?.name ?? "?"),
            )}
            {row.era && <span className="opacity-70">, {row.era}</span>}
          </p>

          <p>
            {t.admin_by} @{row.uploader?.username ?? "?"}
          </p>

          <p className="text-sm opacity-70">
            {t.admin_sent} {date(row.created_at)}
            {row.reviewed_at && ` · ${t.admin_reviewed} ${date(row.reviewed_at)}`}
            {` · ${t.admin_terms} ${row.terms_version}`}
          </p>
        </div>


        <CheckResult t={t} moderation={row.moderation} />


        <div className="flex flex-col gap-2">
          <label htmlFor={`brand_${row.id}`} className="text-sm uppercase tracking-[0.2em] font-light">
            {t.upload_brand}
          </label>

          <BrandPicker
            t={t}
            id={`brand_${row.id}`}
            brands={brands}
            value={brand_ids}
            on_change={set_brand_ids}
            field_class="border border-blood bg-bone py-2 pl-3 font-light outline-none focus:outline-2 focus:outline-blood"
          />
        </div>


        <label className="flex flex-col gap-2">
          <span className="text-sm uppercase tracking-[0.2em] font-light">{t.upload_category}</span>

          <span className="relative">
            <select
              value={category}
              onChange={(event) => set_category(event.target.value as Category | "")}
              className="w-full cursor-pointer appearance-none border border-blood bg-bone py-2 pr-10 pl-3 font-light outline-none focus:outline-2 focus:outline-blood"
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
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            >
              <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
        </label>


        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm uppercase tracking-[0.2em] font-light">{t.upload_mode}</legend>

          <div className="flex flex-wrap gap-2">
            {MODES.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name={`mode_${row.id}`}
                  value={value}
                  checked={mode === value}
                  onChange={() => set_mode(value)}
                  className="peer sr-only"
                />

                <span
                  className="
                    flex items-baseline gap-2 border border-blood px-3 py-2 font-light
                    transition-colors duration-150 hover:bg-blood/10
                    peer-checked:bg-blood peer-checked:text-bone
                    peer-focus-visible:outline-2 peer-focus-visible:outline-blood
                  "
                >
                  <span className="font-display opacity-70">{MODE_NUMBERS[value]}</span>
                  {mode_name(t, value)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>


        <label className="flex flex-col gap-2">
          <span className="text-sm uppercase tracking-[0.2em] font-light">{t.admin_note}</span>

          <textarea
            value={note}
            maxLength={500}
            rows={2}
            onChange={(event) => set_note(event.target.value)}
            className="resize-y border border-blood bg-bone px-3 py-2 font-light outline-none focus:outline-2 focus:outline-blood"
          />
        </label>


        <div className="flex flex-wrap items-center gap-3">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              disabled={busy}
              onClick={() => review(action.status)}
              className={`
                cursor-pointer border border-blood px-5 py-2 font-light
                transition-colors duration-150 disabled:cursor-wait disabled:opacity-50
                ${action.main ? "bg-blood text-bone hover:bg-bone hover:text-blood" : "hover:bg-blood hover:text-bone"}
              `}
            >
              {action.label}
            </button>
          ))}

          <p aria-live="polite" className="text-sm font-light">{message}</p>
        </div>
      </div>
    </article>
  );
}


function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 text-blood font-light">
      {children}
    </main>
  );
}


// What the automatic check (Google Cloud Vision) found. Red boxes for
// anything the admin should look at, a quiet line otherwise.
function CheckResult({ t, moderation }: { t: Dictionary; moderation: Moderation | null }) {
  if (!moderation) {
    return <p className="text-sm font-light opacity-70">{t.admin_check_none}</p>;
  }

  const branding = moderation.text !== null || moderation.logos.length > 0;
  const unsafe = moderation.unsafe.length > 0;

  if (!branding && !unsafe) {
    return <p className="text-sm font-light opacity-70">{t.admin_check_clean}</p>;
  }


  const unsafe_name: Record<string, string> = {
    adult: t.admin_unsafe_adult,
    racy: t.admin_unsafe_racy,
    violence: t.admin_unsafe_violence,
  };


  return (
    <div className="flex flex-col gap-2 border border-blood bg-blood px-4 py-3 font-light text-bone">
      {branding && <p>{t.admin_text_found}</p>}

      {moderation.text && (
        <p className="text-sm">
          {t.admin_check_text}: <span className="italic">&ldquo;{moderation.text}&rdquo;</span>
        </p>
      )}

      {moderation.logos.length > 0 && (
        <p className="text-sm">
          {t.admin_check_logos}:{" "}
          {moderation.logos.map((logo) => `${logo.name} (${Math.round(logo.score * 100)}%)`).join(", ")}
        </p>
      )}

      {unsafe && (
        <p>
          {t.admin_check_unsafe} {moderation.unsafe.map((kind) => unsafe_name[kind] ?? kind).join(", ")}
        </p>
      )}
    </div>
  );
}

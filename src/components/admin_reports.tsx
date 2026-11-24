"use client";

// Admin page, "Reports" tab: open reports from players, grouped by photo.
//
// For each reported photo the admin can:
//   - change the brand (prefilled with a player's suggestion) and close the reports,
//   - take the photo out of the game and close the reports,
//   - dismiss the reports and leave the photo as it is.
//
// Brand and status changes go through review_submission() (admins only);
// closing reports is an update that row level security allows admins only.

/* eslint-disable @next/next/no-img-element -- photos come from Supabase Storage. */

import { useCallback, useEffect, useState } from "react";

import type { BrandOption } from "@/components/admin_view";
import { reason_name, type ReportReason } from "@/components/report_form";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";
import { photo_url } from "@/lib/uploads/photo_url";
import type { SubmissionStatus } from "@/lib/uploads/types";


type ReportRow = {
  id: number;
  reason: ReportReason;
  note: string | null;
  created_at: string;
  suggested_brand: BrandOption | null;
  reporter: { username: string } | null;
  submission: {
    id: string;
    image_path: string;
    status: SubmissionStatus;
    era: string | null;
    review_note: string | null;
    brand: BrandOption | null;
    uploader: { username: string } | null;
  } | null;
};


// One reported photo with all its open reports.
type Group = {
  submission: NonNullable<ReportRow["submission"]>;
  reports: ReportRow[];
};


const COLUMNS = `
  id, reason, note, created_at,
  suggested_brand:brands(id, name),
  reporter:profiles(username),
  submission:submissions(
    id, image_path, status, era, review_note,
    brand:brands(id, name),
    uploader:profiles!user_id(username)
  )
`;


export function ReportsList({ brands, on_change }: { brands: BrandOption[]; on_change: () => void }) {
  const { t } = useLanguage();
  const [groups, set_groups] = useState<Group[] | null>(null);


  const load = useCallback(async () => {
    const { data } = await create_client()
      .from("reports")
      .select(COLUMNS)
      .eq("status", "open")
      .order("created_at", { ascending: true })
      .limit(200);

    const by_photo = new Map<string, Group>();

    for (const row of (data as unknown as ReportRow[] | null) ?? []) {
      if (!row.submission) {
        continue;
      }

      const group = by_photo.get(row.submission.id) ?? { submission: row.submission, reports: [] };

      group.reports.push(row);
      by_photo.set(row.submission.id, group);
    }

    // Most reported photos first.
    set_groups([...by_photo.values()].sort((a, b) => b.reports.length - a.reports.length));
  }, []);


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading data on mount
    load();
  }, [load]);


  function on_done(submission_id: string) {
    set_groups((current) => (current ?? []).filter((group) => group.submission.id !== submission_id));
    on_change();
  }


  if (groups === null) {
    return <p className="font-light">{t.loading}</p>;
  }

  if (groups.length === 0) {
    return <p className="font-light">{t.admin_reports_empty}</p>;
  }


  return (
    <>
      {groups.map((group) => (
        <ReportCard key={group.submission.id} group={group} brands={brands} on_done={on_done} />
      ))}
    </>
  );
}


type CardState = "idle" | "busy" | "error";


function ReportCard({ group, brands, on_done }: {
  group: Group;
  brands: BrandOption[];
  on_done: (submission_id: string) => void;
}) {
  const { t, language } = useLanguage();
  const { submission, reports } = group;

  // Start from a player's suggested brand, if any.
  const suggested = reports.find((report) => report.suggested_brand)?.suggested_brand;

  const [brand_id, set_brand_id] = useState(String(suggested?.id ?? submission.brand?.id ?? ""));
  const [state, set_state] = useState<CardState>("idle");


  async function close_reports(status: "resolved" | "dismissed") {
    const { error } = await create_client()
      .from("reports")
      .update({ status })
      .in("id", reports.map((report) => report.id));

    return !error;
  }


  async function act(action: "brand" | "remove" | "dismiss") {
    set_state("busy");

    const supabase = create_client();
    let ok = true;

    if (action !== "dismiss") {
      const { error } = await supabase.rpc("review_submission", {
        p_id: submission.id,
        p_status: action === "remove" ? "removed" : submission.status,
        p_brand_id: action === "brand" && brand_id ? Number(brand_id) : null,
        // review_submission replaces the note, so pass the current one on.
        p_note: submission.review_note,
      });

      ok = !error;
    }

    if (ok) {
      ok = await close_reports(action === "dismiss" ? "dismissed" : "resolved");
    }

    if (ok) {
      on_done(submission.id);
    } else {
      set_state("error");
    }
  }


  const status_label: Record<SubmissionStatus, string> = {
    pending: t.admin_tab_pending,
    approved: t.admin_tab_approved,
    rejected: t.admin_tab_rejected,
    removed: t.admin_tab_removed,
  };

  const date = (value: string) =>
    new Date(value).toLocaleDateString(language, { day: "numeric", month: "short" });

  const url = photo_url(submission.image_path);
  const busy = state === "busy";

  const button = "cursor-pointer border border-blood px-4 py-2 font-light transition-colors duration-150 disabled:cursor-wait disabled:opacity-50";


  return (
    <article className="grid gap-6 border border-blood bg-bone/85 p-6 backdrop-blur-sm md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <a href={url} target="_blank" rel="noreferrer" aria-label={t.admin_open} className="block self-start">
        <img src={url} alt="" className="max-h-[60vh] w-full border border-blood bg-blood/5 object-contain" />
      </a>


      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 font-light">
          <p className="font-display text-3xl">
            {submission.brand?.name ?? "?"}
            {submission.era && <span className="opacity-70">, {submission.era}</span>}
          </p>

          <p>
            {t.admin_by} @{submission.uploader?.username ?? "?"} · {status_label[submission.status]}
          </p>
        </div>


        {/* The reports */}
        <ul className="flex flex-col">
          {reports.map((report) => (
            <li key={report.id} className="flex flex-col gap-1 border-t border-blood/40 py-3 font-light">
              <p>
                <span className="font-normal">{reason_name(t, report.reason)}</span>
                <span className="opacity-70">
                  {" · "}{t.admin_reported_by} @{report.reporter?.username ?? "?"} · {date(report.created_at)}
                </span>
              </p>

              {report.suggested_brand && (
                <p className="text-sm">{t.admin_suggested}: {report.suggested_brand.name}</p>
              )}

              {report.note && <p className="text-sm italic">“{report.note}”</p>}
            </li>
          ))}
        </ul>


        {/* Decision */}
        <label className="flex flex-col gap-2">
          <span className="text-sm uppercase tracking-[0.2em] font-light">{t.upload_brand}</span>

          <span className="relative">
            <select
              value={brand_id}
              onChange={(event) => set_brand_id(event.target.value)}
              className="w-full cursor-pointer appearance-none border border-blood bg-bone py-2 pr-10 pl-3 font-light outline-none focus:outline-2 focus:outline-blood"
            >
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


        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => act("brand")}
            className={`${button} bg-blood text-bone hover:bg-bone hover:text-blood`}
          >
            {t.admin_fix_brand}
          </button>

          {submission.status !== "removed" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => act("remove")}
              className={`${button} hover:bg-blood hover:text-bone`}
            >
              {t.admin_remove}
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => act("dismiss")}
            className={`${button} hover:bg-blood hover:text-bone`}
          >
            {t.admin_dismiss}
          </button>

          {state === "error" && <p aria-live="polite" className="text-sm font-light">{t.admin_error}</p>}
        </div>
      </div>
    </article>
  );
}

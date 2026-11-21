"use client";

// Player profile: change username, see score and streaks, log out.

import Link from "next/link";
import { useEffect, useState } from "react";

import { SecondaryButton } from "@/components/secondary_button";
import { useAuth } from "@/lib/auth/auth_provider";
import { USERNAME_PATTERN, type Profile } from "@/lib/auth/types";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client } from "@/lib/supabase/client";


type SaveState = "idle" | "saving" | "saved" | "taken" | "invalid";


export function ProfileView() {
  const { t } = useLanguage();
  const { loading, user, profile, set_profile, sign_out } = useAuth();
  const uploads = useUploadCounts(user?.id);


  if (loading) {
    return <Centered>{t.loading}</Centered>;
  }

  if (!user || !profile) {
    return (
      <Centered>
        <Link href="/login?next=/profile" className="underline underline-offset-4">
          {t.profile_login_needed}
        </Link>
      </Centered>
    );
  }


  const stats = [
    { label: t.profile_total, value: profile.total_score },
    { label: t.profile_games, value: profile.games_played },
    { label: t.profile_streak, value: `${profile.current_streak} ${t.profile_days}` },
    { label: t.profile_best, value: `${profile.best_streak} ${t.profile_days}` },
  ];


  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-xl flex-col border border-blood bg-bone/85 px-8 py-12 text-blood backdrop-blur-sm">
        <h1 className="font-display font-light text-5xl">{t.profile_title}</h1>

        <p className="mt-2 font-light opacity-70">{user.email}</p>


        <UsernameForm key={profile.username} profile={profile} on_saved={set_profile} />


        <dl className="mt-10 grid grid-cols-2 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="border-t border-blood pt-3">
              <dt className="text-sm uppercase tracking-[0.2em] font-light">{stat.label}</dt>
              <dd className="mt-1 font-display font-light text-4xl">{stat.value}</dd>
            </div>
          ))}

          {/* Uploads: every photo sent, with how many made it into the game. */}
          <div className="col-span-2 border-t border-blood pt-3">
            <dt className="text-sm uppercase tracking-[0.2em] font-light">{t.profile_uploads}</dt>

            <dd className="mt-1 flex items-baseline gap-3">
              <span className="font-display font-light text-4xl">{uploads ? uploads.total : "–"}</span>

              {uploads && (
                <span className="font-light opacity-70">
                  {uploads.approved} {t.profile_uploads_in_game}
                </span>
              )}
            </dd>
          </div>
        </dl>

        <Link
          href="/upload"
          className="mt-6 self-start font-light underline underline-offset-4 decoration-1 hover:decoration-2"
        >
          {t.profile_upload_link}
        </Link>


        <button
          type="button"
          onClick={sign_out}
          className="mt-10 self-start font-light underline underline-offset-4 decoration-1 hover:decoration-2 cursor-pointer"
        >
          {t.profile_logout}
        </button>
      </div>
    </main>
  );
}


type UsernameFormProps = {
  profile: Profile;
  on_saved: (profile: Profile) => void;
};


function UsernameForm({ profile, on_saved }: UsernameFormProps) {
  const { t } = useLanguage();
  const [username, set_username] = useState(profile.username);
  const [state, set_state] = useState<SaveState>("idle");


  async function save(event: React.FormEvent) {
    event.preventDefault();

    const value = username.trim().toLowerCase();

    if (!USERNAME_PATTERN.test(value)) {
      set_state("invalid");
      return;
    }

    set_state("saving");

    const { data, error } = await create_client()
      .from("profiles")
      .update({ username: value })
      .eq("id", profile.id)
      .select()
      .single();

    if (error) {
      // 23505 = unique violation: someone else has this name.
      set_state(error.code === "23505" ? "taken" : "invalid");
      return;
    }

    on_saved(data as Profile);
    set_state("saved");
  }


  const message = {
    idle: t.profile_username_help,
    saving: t.profile_username_help,
    saved: t.profile_saved,
    taken: t.profile_taken,
    invalid: t.profile_invalid,
  }[state];


  return (
    <form onSubmit={save} className="mt-8 flex flex-col gap-3">
      <label htmlFor="username" className="text-sm uppercase tracking-[0.2em] font-light">
        {t.profile_username}
      </label>

      <div className="flex gap-3">
        <input
          id="username"
          value={username}
          maxLength={20}
          autoComplete="username"
          onChange={(event) => {
            set_username(event.target.value);
            set_state("idle");
          }}
          className="min-w-0 flex-1 border border-blood bg-bone px-4 py-3 text-lg font-light text-blood outline-none focus:outline-2 focus:outline-blood"
        />

        <SecondaryButton type="submit" disabled={state === "saving"}>
          {t.profile_save}
        </SecondaryButton>
      </div>

      <p aria-live="polite" className="text-sm font-light">{message}</p>
    </form>
  );
}


// How many photos this player has sent, and how many are approved.
// Row level security only lets players count their own submissions.
function useUploadCounts(user_id: string | undefined) {
  const [counts, set_counts] = useState<{ total: number; approved: number } | null>(null);


  useEffect(() => {
    if (!user_id) {
      return;
    }

    const supabase = create_client();

    const count = (status?: string) => {
      let query = supabase
        .from("submissions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user_id);

      if (status) {
        query = query.eq("status", status);
      }

      return query;
    };


    Promise.all([count(), count("approved")]).then(([total, approved]) => {
      set_counts({ total: total.count ?? 0, approved: approved.count ?? 0 });
    });
  }, [user_id]);


  return counts;
}


function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 text-blood font-light">
      {children}
    </main>
  );
}

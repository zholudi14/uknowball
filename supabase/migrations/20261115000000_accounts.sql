-- Accounts: player profiles, finished games, streaks and the leaderboard.
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.


-- ---------------------------------------------------------------------------
-- Profiles: one per signed-up player (auth.users holds the email/login).
-- ---------------------------------------------------------------------------

create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  username       text not null unique
                 check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar_url     text,

  total_score    integer not null default 0,
  games_played   integer not null default 0,

  current_streak integer not null default 0,   -- days in a row with a finished game
  best_streak    integer not null default 0,
  last_played_on date,                         -- UTC date of the last finished game

  created_at     timestamptz not null default now()
);


-- ---------------------------------------------------------------------------
-- Games: every finished game of a logged-in player.
-- ---------------------------------------------------------------------------

create table public.games (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  mode       text not null check (mode in ('avant-garde', 'luxury', 'everyday')),
  score      integer not null check (score >= 0),
  total      integer not null check (total > 0 and score <= total),
  played_at  timestamptz not null default now()
);

create index games_user_id_idx on public.games (user_id, played_at desc);


-- ---------------------------------------------------------------------------
-- New player -> profile with a starter username (player_ + 8 random chars).
-- They can change it later on their profile page.
-- ---------------------------------------------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    'player_' || substr(replace(new.id::text, '-', ''), 1, 8),
    new.raw_user_meta_data ->> 'avatar_url'
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ---------------------------------------------------------------------------
-- record_game: the only way to save a game. Runs on the server, so players
-- can't edit their totals or streaks directly.
-- ---------------------------------------------------------------------------

create function public.record_game(p_mode text, p_score integer, p_total integer)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  today   date := (now() at time zone 'utc')::date;
  profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;

  insert into public.games (user_id, mode, score, total)
  values (auth.uid(), p_mode, p_score, p_total);

  update public.profiles
  set
    total_score    = total_score + p_score,
    games_played   = games_played + 1,
    current_streak = case
                       when last_played_on = today     then current_streak
                       when last_played_on = today - 1 then current_streak + 1
                       else 1
                     end,
    last_played_on = today
  where id = auth.uid()
  returning * into profile;

  update public.profiles
  set best_streak = greatest(best_streak, current_streak)
  where id = auth.uid()
  returning * into profile;

  return profile;
end;
$$;


-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.games enable row level security;

-- Profiles are public (username, scores) for the leaderboard.
create policy "profiles are readable by everyone"
  on public.profiles for select
  using (true);

-- Players can only change their own username/avatar. Scores and streaks are
-- protected by the column grants below, so only record_game changes them.
create policy "players update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke update on public.profiles from authenticated, anon;
grant update (username, avatar_url) on public.profiles to authenticated;

-- Players see only their own games; inserts happen through record_game.
create policy "players read their own games"
  on public.games for select
  using (auth.uid() = user_id);

revoke insert, update, delete on public.games from authenticated, anon;

grant execute on function public.record_game(text, integer, integer) to authenticated;
revoke execute on function public.record_game(text, integer, integer) from anon, public;

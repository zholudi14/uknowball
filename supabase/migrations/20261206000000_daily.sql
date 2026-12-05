-- Daily game: one set of 5 photos a day, the same for every player.
--
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261205000000_moderation.sql to have run first.
--
-- - A new day starts at midnight Helsinki time (helsinki_today()).
-- - dailies: the set for each day, made by the server (src/lib/daily) on the
--   first visit of the day. It holds the answers, so nobody but the server
--   can read it.
-- - daily_plays: one play per player per day, saved answer by answer through
--   answer_daily(). The server checks every answer, so scores can't be faked
--   and the answers never reach the browser before the player has chosen.
-- - record_game() is removed: scores and streaks now only change when a
--   daily play is finished.
-- - leaderboards() replaces mode_leaderboards(): today's ranking and all time.


-- ---------------------------------------------------------------------------
-- The current game day.
-- ---------------------------------------------------------------------------

create function public.helsinki_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Europe/Helsinki')::date;
$$;


-- ---------------------------------------------------------------------------
-- dailies: the set of each day.
--
-- rounds is a list of 5 rounds in playing order (easiest first):
--   {
--     "item_id": "cdg_03" | "upload_<uuid>",
--     "group": "...",                  -- same garment = same group
--     "mode": "everyday" | "luxury" | "avant-garde",
--     "image": "/images/test/p_....webp" | storage URL,
--     "options": ["A", "B", "C", "D"],
--     "answer": "B",
--     "piece": "dress, 1997",
--     "credit": "username" | null,     -- uploader
--     "submission_id": "<uuid>" | null
--   }
-- ---------------------------------------------------------------------------

create table public.dailies (
  day        date primary key,
  number     integer not null unique check (number > 0),   -- "uknowball #12"
  rounds     jsonb not null check (jsonb_typeof(rounds) = 'array'),
  created_at timestamptz not null default now()
);

-- No policies: only the secret key and the functions below can read it.
alter table public.dailies enable row level security;


-- ---------------------------------------------------------------------------
-- daily_plays: a logged-in player's play of one day.
-- ---------------------------------------------------------------------------

create table public.daily_plays (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  day         date not null references public.dailies (day) on delete cascade,

  answers     text[] not null default '{}',      -- chosen option per round
  results     boolean[] not null default '{}',   -- right or wrong per round
  score       integer not null default 0,

  started_at  timestamptz not null default now(),
  finished_at timestamptz,

  primary key (user_id, day)
);

create index daily_plays_board_idx on public.daily_plays (day, score desc, finished_at)
  where finished_at is not null;

alter table public.daily_plays enable row level security;

create policy "players read their own daily plays"
  on public.daily_plays for select
  using (auth.uid() = user_id);

revoke insert, update, delete on public.daily_plays from authenticated, anon;


-- Finished daily plays are also saved as games (mode "daily").
alter table public.games drop constraint games_mode_check;

alter table public.games add constraint games_mode_check
  check (mode in ('avant-garde', 'luxury', 'everyday', 'daily'));


comment on column public.profiles.last_played_on is
  'Helsinki date of the last finished daily game (UTC before the daily game).';


-- ---------------------------------------------------------------------------
-- answer_daily: check and save one answer of a logged-in player.
--
-- Rounds are answered in order. Sending a round that was already answered
-- returns the saved result again (safe to retry after a network error).
-- A play started before midnight can still be finished the next day.
--
-- Returns the reveal for that round:
--   { choice, correct, answer, piece, credit, submission_id,
--     score, finished, profile (only when the play has just finished) }
-- ---------------------------------------------------------------------------

create function public.answer_daily(p_day date, p_round integer, p_choice text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today   date := public.helsinki_today();
  daily   public.dailies;
  play    public.daily_plays;
  rnd     jsonb;
  total   integer;
  correct boolean;
  profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;

  select * into daily from public.dailies where day = p_day;

  if daily.day is null then
    raise exception 'no daily';
  end if;

  total := jsonb_array_length(daily.rounds);

  if p_round < 0 or p_round >= total then
    raise exception 'no such round';
  end if;


  -- Today's set, or yesterday's if this player had already started it.
  if p_day <> today then
    if p_day <> today - 1
      or not exists (select 1 from public.daily_plays where user_id = auth.uid() and day = p_day)
    then
      raise exception 'day over';
    end if;
  end if;


  insert into public.daily_plays (user_id, day)
  values (auth.uid(), p_day)
  on conflict do nothing;

  select * into play
  from public.daily_plays
  where user_id = auth.uid() and day = p_day
  for update;


  rnd := daily.rounds -> p_round;


  -- Already answered: send the saved result again.
  if p_round < coalesce(cardinality(play.answers), 0) then
    return jsonb_build_object(
      'choice',        play.answers[p_round + 1],
      'correct',       play.results[p_round + 1],
      'answer',        rnd -> 'answer',
      'piece',         rnd -> 'piece',
      'credit',        rnd -> 'credit',
      'submission_id', rnd -> 'submission_id',
      'score',         play.score,
      'finished',      play.finished_at is not null
    );
  end if;

  if p_round > coalesce(cardinality(play.answers), 0) then
    raise exception 'answer the rounds in order';
  end if;

  if not (rnd -> 'options') ? p_choice then
    raise exception 'not an option';
  end if;


  correct := p_choice = rnd ->> 'answer';

  update public.daily_plays
  set
    answers     = answers || p_choice,
    results     = results || correct,
    score       = score + correct::integer,
    finished_at = case when p_round = total - 1 then now() end
  where user_id = auth.uid() and day = p_day
  returning * into play;


  -- Last round: the game counts for the profile, like a finished game did before.
  if play.finished_at is not null then
    insert into public.games (user_id, mode, score, total)
    values (auth.uid(), 'daily', play.score, total);

    update public.profiles
    set
      total_score    = total_score + play.score,
      games_played   = games_played + 1,
      current_streak = case
                         when last_played_on = p_day     then current_streak
                         when last_played_on = p_day - 1 then current_streak + 1
                         else 1
                       end,
      last_played_on = greatest(last_played_on, p_day)
    where id = auth.uid();

    update public.profiles
    set best_streak = greatest(best_streak, current_streak)
    where id = auth.uid()
    returning * into profile;
  end if;


  return jsonb_build_object(
    'choice',        p_choice,
    'correct',       correct,
    'answer',        rnd -> 'answer',
    'piece',         rnd -> 'piece',
    'credit',        rnd -> 'credit',
    'submission_id', rnd -> 'submission_id',
    'score',         play.score,
    'finished',      play.finished_at is not null,
    'profile',       case when profile.id is null then null else to_jsonb(profile) end
  );
end;
$$;

revoke execute on function public.answer_daily(date, integer, text) from public, anon;
grant execute on function public.answer_daily(date, integer, text) to authenticated;


-- ---------------------------------------------------------------------------
-- leaderboards: two boards in one call.
--   "today" -> today's finished plays: best score first, then who finished first.
--   "all"   -> everyone by total score: then fewer games, then alphabetical.
-- games is the player's number of finished games (both boards).
-- ---------------------------------------------------------------------------

create function public.leaderboards(p_limit integer default 10)
returns table (
  board    text,
  rank     integer,
  user_id  uuid,
  username text,
  score    integer,
  games    integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with lim as (
    select least(greatest(p_limit, 1), 50) as n
  ),

  today as (
    select
      'today'::text as board,
      row_number() over (order by dp.score desc, dp.finished_at asc, p.username asc)::integer as rank,
      p.id as user_id,
      p.username,
      dp.score,
      p.games_played as games
    from public.daily_plays dp
    join public.profiles p on p.id = dp.user_id
    where dp.day = public.helsinki_today()
      and dp.finished_at is not null
  ),

  all_time as (
    select
      'all'::text as board,
      row_number() over (order by p.total_score desc, p.games_played asc, p.username asc)::integer as rank,
      p.id as user_id,
      p.username,
      p.total_score as score,
      p.games_played as games
    from public.profiles p
    where p.games_played > 0
  )

  select * from today where rank <= (select n from lim)
  union all
  select * from all_time where rank <= (select n from lim)
  order by board desc, rank;
$$;

grant execute on function public.leaderboards(integer) to anon, authenticated;


-- ---------------------------------------------------------------------------
-- Gone: the browser no longer reports its own score, and modes are no
-- longer ranked separately.
-- ---------------------------------------------------------------------------

drop function public.record_game(text, integer, integer);

drop function public.mode_leaderboards(integer);

-- Leaderboards per game mode: top players by total score in each mode.
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261115000000_accounts.sql to have run first.
--
-- Players can only read their own rows in games, so the totals are added up
-- by this function. It only returns usernames and totals, never single games.


-- Speeds up adding up scores per mode and player.
create index games_mode_user_idx on public.games (mode, user_id);


-- ---------------------------------------------------------------------------
-- mode_leaderboards: the top p_limit players of every mode, in one call.
-- Rank 1 is the mode's champion.
-- Ties: fewer games wins (more accurate), then alphabetical.
-- ---------------------------------------------------------------------------

create function public.mode_leaderboards(p_limit integer default 10)
returns table (
  mode     text,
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
  with totals as (
    select
      g.mode,
      g.user_id,
      sum(g.score)::integer as score,
      count(*)::integer     as games
    from public.games g
    group by g.mode, g.user_id
  ),

  ranked as (
    select
      t.mode,
      row_number() over (
        partition by t.mode
        order by t.score desc, t.games asc, p.username asc
      )::integer as rank,
      t.user_id,
      p.username,
      t.score,
      t.games
    from totals t
    join public.profiles p on p.id = t.user_id
  )

  select mode, rank, user_id, username, score, games
  from ranked
  where rank <= least(greatest(p_limit, 1), 50)
  order by mode, rank;
$$;


grant execute on function public.mode_leaderboards(integer) to anon, authenticated;

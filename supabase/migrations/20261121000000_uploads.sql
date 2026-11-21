-- Uploads: brands, player submissions, reports, admins and the photo bucket.
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261115000000_accounts.sql to have run first.
--
-- Who writes what:
--   - Submissions are inserted only by the server (upload API route, secret
--     key), after it has baked in the stickers and stripped EXIF with Sharp.
--   - Photos go into the "photos" bucket the same way. Players can't upload
--     files directly, so the sticker editor can't be bypassed.
--   - Admins approve or reject through review_submission().
--   - Players file reports themselves (RLS checks they are who they say).


-- ---------------------------------------------------------------------------
-- Admins: a flag on the profile. Players can't set it (the accounts
-- migration only lets them update username and avatar_url).
-- Make someone an admin in the SQL Editor:
--   update public.profiles set is_admin = true where username = '...';
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column is_admin boolean not null default false;


create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;


-- ---------------------------------------------------------------------------
-- Brands: every house a photo can be tagged with, and the game modes it
-- fits. Seeded from src/data/brands.ts (BRANDS + MODE_BRANDS).
-- ---------------------------------------------------------------------------

create table public.brands (
  id         bigint generated always as identity primary key,
  name       text not null unique check (char_length(name) between 1 and 60),
  modes      text[] not null default '{}'
             check (modes <@ array['avant-garde', 'luxury', 'everyday']::text[]),
  created_at timestamptz not null default now()
);


insert into public.brands (name, modes) values
  ('Alexander McQueen', array['luxury']::text[]),
  ('Ann Demeulemeester', array['avant-garde']::text[]),
  ('Balenciaga', array['luxury', 'everyday']::text[]),
  ('Bape', array['everyday']::text[]),
  ('Barbour', array['everyday']::text[]),
  ('Boris Bidjan Saberi', array['avant-garde']::text[]),
  ('C.P. Company', array['luxury']::text[]),
  ('Carhartt', array['everyday']::text[]),
  ('Carol Christian Poell', array['avant-garde']::text[]),
  ('Champion', array['everyday']::text[]),
  ('Comme des Garçons', array['avant-garde', 'everyday']::text[]),
  ('Dickies', array['everyday']::text[]),
  ('Dior Homme', array['luxury']::text[]),
  ('Dries Van Noten', array['avant-garde']::text[]),
  ('Helmut Lang', array['avant-garde']::text[]),
  ('Hysteric Glamour', array['everyday']::text[]),
  ('Issey Miyake', array['avant-garde']::text[]),
  ('Jean Paul Gaultier', array['avant-garde']::text[]),
  ('Junya Watanabe', array['avant-garde']::text[]),
  ('Kapital', array['everyday']::text[]),
  ('Levi''s', array['everyday']::text[]),
  ('Maison Margiela', array['avant-garde']::text[]),
  ('Miu Miu', array['luxury']::text[]),
  ('Moschino', array['luxury']::text[]),
  ('Number (N)ine', array['avant-garde']::text[]),
  ('Patagonia', array['everyday']::text[]),
  ('Prada', array['luxury']::text[]),
  ('Raf Simons', array['avant-garde', 'everyday']::text[]),
  ('Rick Owens', array['avant-garde', 'luxury', 'everyday']::text[]),
  ('Stone Island', array['luxury']::text[]),
  ('Stussy', array['everyday']::text[]),
  ('Supreme', array['everyday']::text[]),
  ('Undercover', array['avant-garde']::text[]),
  ('Vivienne Westwood', array['luxury']::text[]),
  ('Yohji Yamamoto', array['avant-garde']::text[]);


-- ---------------------------------------------------------------------------
-- Submissions: one uploaded (already stickered) photo each.
-- ---------------------------------------------------------------------------

create table public.submissions (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  brand_id           bigint not null references public.brands (id),
  era                text check (char_length(era) <= 40),   -- optional, e.g. "AW03"

  image_path         text not null unique,                  -- path in the "photos" bucket
  width              integer check (width > 0),
  height             integer check (height > 0),

  -- pending  -> waiting for an admin
  -- approved -> in the game pool
  -- rejected -> turned down at review
  -- removed  -> taken out later (takedown, uploader asked, wrong brand)
  status             text not null default 'pending'
                     check (status in ('pending', 'approved', 'rejected', 'removed')),

  mode               text check (mode in ('avant-garde', 'luxury', 'everyday')),

  -- Auto-moderation result: readable text (tags, logos) found on the photo.
  -- null = not checked yet.
  text_detected      boolean,

  -- Upload terms: the uploader ticked the box for this terms version.
  permission_granted boolean not null check (permission_granted),
  permission_at      timestamptz not null default now(),
  terms_version      text not null,

  review_note        text check (char_length(review_note) <= 500),
  reviewed_by        uuid references public.profiles (id) on delete set null,
  reviewed_at        timestamptz,

  created_at         timestamptz not null default now(),

  -- A photo in the game must belong to a mode.
  constraint approved_needs_mode check (status <> 'approved' or mode is not null)
);

create index submissions_status_idx on public.submissions (status, created_at);
create index submissions_user_id_idx on public.submissions (user_id, created_at desc);
create index submissions_pool_idx on public.submissions (mode) where status = 'approved';


-- Anti-spam: at most 10 photos waiting for review per player.
-- A trigger, so it holds even for inserts made with the secret key.
create function public.limit_pending_submissions()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.submissions
    where user_id = new.user_id and status = 'pending'
  ) >= 10 then
    raise exception 'too many pending submissions';
  end if;

  return new;
end;
$$;

create trigger submissions_limit_pending
  before insert on public.submissions
  for each row execute function public.limit_pending_submissions();


-- ---------------------------------------------------------------------------
-- review_submission: the only way to change a submission's status.
-- Admins can also fix the brand (e.g. after a "wrong brand" report).
-- ---------------------------------------------------------------------------

create function public.review_submission(
  p_id       uuid,
  p_status   text,
  p_mode     text default null,
  p_brand_id bigint default null,
  p_note     text default null
)
returns public.submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.submissions;
begin
  if not public.is_admin() then
    raise exception 'admins only';
  end if;

  update public.submissions
  set
    status      = p_status,
    mode        = coalesce(p_mode, mode),
    brand_id    = coalesce(p_brand_id, brand_id),
    review_note = p_note,
    reviewed_by = auth.uid(),
    reviewed_at = now()
  where id = p_id
  returning * into submission;

  if submission.id is null then
    raise exception 'submission not found';
  end if;

  return submission;
end;
$$;


-- ---------------------------------------------------------------------------
-- Reports: players flag a photo in the game.
-- ---------------------------------------------------------------------------

create table public.reports (
  id                 bigint generated always as identity primary key,
  submission_id      uuid not null references public.submissions (id) on delete cascade,
  user_id            uuid not null references public.profiles (id) on delete cascade,

  reason             text not null
                     check (reason in ('wrong_brand', 'stolen_photo', 'brand_visible', 'inappropriate', 'other')),
  note               text check (char_length(note) <= 500),
  suggested_brand_id bigint references public.brands (id),   -- for wrong_brand

  status             text not null default 'open'
                     check (status in ('open', 'resolved', 'dismissed')),

  created_at         timestamptz not null default now(),

  -- One report per player, photo and reason.
  unique (submission_id, user_id, reason)
);

create index reports_open_idx on public.reports (created_at) where status = 'open';


-- ---------------------------------------------------------------------------
-- Photo bucket. Public, so the game can show photos by URL. Paths are random
-- UUIDs. There are no insert policies, so only the server (secret key) can
-- add files. WebP only, max 5 MB.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/webp']);


-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.brands enable row level security;
alter table public.submissions enable row level security;
alter table public.reports enable row level security;


-- Brands: everyone can read the list (upload form, report form).
-- Only admins add or rename brands.
create policy "brands are readable by everyone"
  on public.brands for select
  using (true);

create policy "admins manage brands"
  on public.brands for all
  using (public.is_admin())
  with check (public.is_admin());


-- Submissions: uploaders see their own, admins see all.
-- There's deliberately no public read: approved photos include the answer,
-- so the game pool is served by the server, not read from the browser.
create policy "uploaders read their own submissions"
  on public.submissions for select
  using (auth.uid() = user_id);

create policy "admins read all submissions"
  on public.submissions for select
  using (public.is_admin());

revoke insert, update, delete on public.submissions from authenticated, anon;


-- Reports: players file their own and can see them; admins see and close all.
create policy "players file their own reports"
  on public.reports for insert
  with check (auth.uid() = user_id and status = 'open');

create policy "players read their own reports"
  on public.reports for select
  using (auth.uid() = user_id);

create policy "admins read all reports"
  on public.reports for select
  using (public.is_admin());

create policy "admins close reports"
  on public.reports for update
  using (public.is_admin())
  with check (public.is_admin());

revoke insert, update, delete on public.reports from authenticated, anon;
grant insert (submission_id, user_id, reason, note, suggested_brand_id) on public.reports to authenticated;
grant update (status) on public.reports to authenticated;


-- Functions
grant execute on function public.is_admin() to authenticated, anon;

grant execute on function public.review_submission(uuid, text, text, bigint, text) to authenticated;
revoke execute on function public.review_submission(uuid, text, text, bigint, text) from anon, public;

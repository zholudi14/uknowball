-- Collaborations: a photo can name more than one brand (e.g. Junya Watanabe x Levi's).
-- Also adds Kiko Kostadinov and Asics (e.g. Kiko Kostadinov × Asics).
--
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261124000000_categories.sql to have run first.
--
-- How it works:
--   - submissions.brand_id stays the main brand. It is the right answer in the game.
--   - submissions.collab_brand_ids holds the other brands (at most 2).
--     In the game the right option reads "A × B", and the wrong options are
--     made-up pairs of other brands, so the "×" doesn't give the answer away.


-- ---------------------------------------------------------------------------
-- New brands
-- ---------------------------------------------------------------------------

insert into public.brands (name, modes)
values
  ('Kiko Kostadinov', array['avant-garde']::text[]),
  ('Asics', array['everyday']::text[])
on conflict (name) do nothing;


-- ---------------------------------------------------------------------------
-- Collab brands on submissions
-- ---------------------------------------------------------------------------

alter table public.submissions
  add column collab_brand_ids bigint[] not null default '{}'
  check (cardinality(collab_brand_ids) <= 2);


-- Every collab brand must exist, appear once, and differ from the main brand.
-- A trigger, because a check constraint can't look into the brands table.
create function public.check_collab_brands()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.brand_id = any(new.collab_brand_ids) then
    raise exception 'collab brand repeats the main brand';
  end if;

  if (select count(distinct collab.brand_id) from unnest(new.collab_brand_ids) as collab(brand_id))
     <> cardinality(new.collab_brand_ids) then
    raise exception 'collab brand listed twice';
  end if;

  if exists (
    select 1
    from unnest(new.collab_brand_ids) as collab(brand_id)
    where not exists (select 1 from public.brands b where b.id = collab.brand_id)
  ) then
    raise exception 'unknown collab brand';
  end if;

  return new;
end;
$$;

create trigger submissions_check_collab_brands
  before insert or update of brand_id, collab_brand_ids on public.submissions
  for each row execute function public.check_collab_brands();


-- ---------------------------------------------------------------------------
-- review_submission gets a collab brands parameter.
-- null keeps the current list, '{}' clears it. Same rules as before.
-- ---------------------------------------------------------------------------

drop function public.review_submission(uuid, text, text, bigint, text, text);


create function public.review_submission(
  p_id               uuid,
  p_status           text,
  p_mode             text default null,
  p_brand_id         bigint default null,
  p_note             text default null,
  p_category         text default null,
  p_collab_brand_ids bigint[] default null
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
    status           = p_status,
    mode             = coalesce(p_mode, mode),
    brand_id         = coalesce(p_brand_id, brand_id),
    category         = coalesce(p_category, category),
    collab_brand_ids = coalesce(p_collab_brand_ids, collab_brand_ids),
    review_note      = p_note,
    reviewed_by      = auth.uid(),
    reviewed_at      = now()
  where id = p_id
  returning * into submission;

  if submission.id is null then
    raise exception 'submission not found';
  end if;

  return submission;
end;
$$;


grant execute on function public.review_submission(uuid, text, text, bigint, text, text, bigint[]) to authenticated;
revoke execute on function public.review_submission(uuid, text, text, bigint, text, text, bigint[]) from anon, public;

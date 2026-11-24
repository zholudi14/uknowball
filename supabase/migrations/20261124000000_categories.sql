-- Categories: what kind of piece an uploaded photo shows (top, trousers,
-- jacket, shoes, ...). The game uses it to offer only brands that make that
-- kind of piece (src/lib/game/categories.ts, BRAND_CATEGORIES in src/data/brands.ts).
--
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261121000000_uploads.sql to have run first.


-- The uploader picks it on the upload form; admins can change it at review.
-- Empty for photos uploaded before this migration (the game then allows any brand).
alter table public.submissions
  add column category text
  check (category in (
    'tops', 'bottoms', 'outerwear', 'dress', 'tailoring', 'footwear', 'bags', 'accessories'
  ));


-- review_submission gets a category parameter. Same rules as before:
-- admins only, and the only way to change a submission's status.
drop function public.review_submission(uuid, text, text, bigint, text);


create function public.review_submission(
  p_id       uuid,
  p_status   text,
  p_mode     text default null,
  p_brand_id bigint default null,
  p_note     text default null,
  p_category text default null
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
    category    = coalesce(p_category, category),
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


grant execute on function public.review_submission(uuid, text, text, bigint, text, text) to authenticated;
revoke execute on function public.review_submission(uuid, text, text, bigint, text, text) from anon, public;

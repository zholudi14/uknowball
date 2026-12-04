-- Automatic photo check (Google Cloud Vision, src/lib/uploads/vision.ts).
--
-- Run this once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Needs 20261204000000_collabs.sql to have run first.
--
-- submissions.text_detected (already there) becomes true when readable text
-- or a brand logo was found. The details go in the new moderation column:
--   { "text": "...", "logos": [{ "name": "Nike", "score": 0.91 }], "unsafe": ["racy"] }
-- null = not checked (no API key yet, Google didn't answer, or uploaded before this).


alter table public.submissions
  add column moderation jsonb;


comment on column public.submissions.text_detected is
  'Automatic check: readable text or a brand logo found on the photo. null = not checked.';

comment on column public.submissions.moderation is
  'Automatic check details: text, logos (name + score), unsafe (adult / racy / violence). null = not checked.';

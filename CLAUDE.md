# uknowball

A web game: the player is shown a photo of an archive fashion piece and picks the brand from 4 options.

## Image sourcing (decided)
- NO runway, lookbook, editorial or other copyrighted photos.
- NO scraping Vinted, Depop, Google Images, etc. Listing photos belong to the sellers, and scraping breaks those platforms' terms.
- Chosen approach: **player submissions**. Players upload photos of pieces they own, state the brand, and tick a checkbox giving uknowball permission to use the photo. This also builds the community.
- Possible later extras: eBay Browse API listings (official API, affiliate links via eBay Partner Network) and photos from resellers who give permission.

## Game flow
1. Player signs up and uploads a photo + brand + permission checkbox.
2. Photo goes to a moderation queue (auto-check + admin review).
3. Approved photos enter the game pool.
4. Rounds and a daily puzzle: photo + 4 brand options, then score, streak and a shareable result.
5. Uploader gets credit ("photo by @username").

## Tech stack
- Frontend: Next.js (React) + Tailwind CSS
- Database, auth, storage: Supabase (Postgres, Supabase Auth, Supabase Storage) or Cloudflare R2 for images
- Image processing: Sharp. Resize, convert to WebP, and STRIP EXIF/GPS data (player privacy)
- Backend logic: Next.js API routes + Supabase functions
- Anti-spam: Cloudflare Turnstile
- Auto-moderation: an image moderation API (Sightengine / AWS Rekognition)
- Email: Resend
- Code: GitHub. Hosting: Vercel (auto-deploy on push)
- Domain: Cloudflare or Namecheap
- Analytics: Plausible or Vercel Analytics

## Database tables
- Built (supabase/migrations/20261115000000_accounts.sql): profiles (username, avatar, total score, games played, current/best daily streak) and games (mode, score, date). Scores and streaks change only through the record_game() function.
- Built (supabase/migrations/20261121000000_uploads.sql): profiles.is_admin, brands (name + modes, seeded from src/data/brands.ts), submissions (stickered image path, brand, era, mode, status pending/approved/rejected/removed, text_detected, permission + terms version), reports (wrong_brand/stolen_photo/brand_visible/inappropriate/other), public "photos" storage bucket (WebP only).
  - Only the server (secret key) inserts submissions and uploads photos. Status changes only through review_submission() (admins). Max 10 pending per player.
  - No public read of submissions (approved rows contain the answer); the server serves the game pool.
- Built (supabase/migrations/20261121100000_mode_leaderboards.sql): mode_leaderboards(p_limit) returns the top players of each mode by total score in that mode (rank 1 = champion). The leaderboard page shows all three side by side.
- Planned:
- rounds: which submission is shown on which date
- answers: user, round, chosen brand, correct?

## Non-code requirements
- Upload terms page (uploader owns the photo and grants a usage license), linked from the upload checkbox
- Takedown / report contact for stolen photos
- Brand verification: admin review + "report wrong brand" button
- Privacy policy (GDPR, EU players)

## Build order
1. Game only: playable rounds with ~30 sample items, score, share result
2. Accounts: login, streaks, leaderboard
3. Uploads + moderation: upload form, review queue, admin page
   - Tag-cover stickers: before submitting, the player can drag, resize and rotate uknowball logo stickers (and a blur brush) over tags/logos (e.g. react-konva).
   - The browser sends the photo + sticker positions; the server bakes them in with Sharp, so the editor can't be bypassed.
   - Store only the stickered version, never the original (the answer can't leak).
   - Cap sticker size / covered area so the piece stays playable.
   - Moderation: text detection (e.g. AWS Rekognition) flags photos with readable tags for admin review; add "brand visible" as a report reason.
   - Sticker design: simplified logo badge on a solid blood or bone patch.
4. Growth: daily challenge, difficulty levels, profiles, uploader badges

## Backlog (added 2026-11-21)

1. **Rework game modes so photos and brands match each mode's style.**
   - Define each mode clearly: avant-garde, luxury, everyday.
   - Re-sort the current photos (src/data/sample_items.ts) and brand lists (MODE_BRANDS in src/data/brands.ts, brands.modes in the database).
   - Known problem: everyday has 8 photos, and 3 are clearly not everyday (CDG sequined tee, Rick Owens Dunks, Raf Simons Spiderweb sweater x2).
2. **More brands and photos per mode.**
   - Now: avant-garde 42 photos / 8 brands with photos, luxury 20 / 5, everyday 8 / 5.
   - Main source: player uploads (step 3). Until then: more CC-licensed photos and the admin's own pieces.
3. **"No name" pieces.** A piece that looks designer but is an unbranded or no-name brand. Makes rounds harder and more fun.
   - Open questions:
     - Is "No name" one of the 4 options only in some rounds, or always there?
     - How often should a no-name piece be the answer?
     - Which mode does a no-name piece go in? It should go by how it looks.
   - Uploads: add "No name" to the brand picker as a special brand (a flag on the brands table, not a normal brand).
   - Moderation: harder to verify, so admin review is needed, and "wrong brand" reports also cover "this is actually designer".

## Goals
Grow an audience first. Monetize later (resale affiliate links, newsletter, sponsorships, merch).

## Design
- Gothic style: sharp edges (no rounded corners), no gradients on components.
- Exceptions: the page background is a silver-to-bone gradient (top to bottom); SecondaryButton gets 2px rounded corners on hover.
- Palette only: #666565 (silver, background), #f2e9e9 (bone, text), #380606 (blood, accent). Tokens live in src/app/globals.css.

## Code Requirements
- Code must be written with proper readable indentations and spacing, also 'pressing Enter' for readability.
- Naming of the files shoud be lowercase, short, using _ instead of - where needed.

## Git rules
- Commit after each working change with a clear message. Push to GitHub at the end of each task.
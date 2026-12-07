# uknowball

A web game: the player is shown a photo of an archive fashion piece and picks the brand from 4 options.

## Image sourcing (decided)
- NO runway, lookbook, editorial or other copyrighted photos.
- NO scraping Vinted, Depop, Google Images, etc. Listing photos belong to the sellers, and scraping breaks those platforms' terms.
- NO pieces where the design itself is the logo, i.e. the logo can't be blurred without blurring most of the piece (Vans side stripe, Adidas three stripes, New Balance "N", Timberland boot with tree logo). Also no photos where any logo or brand text is still readable after blurring.
- Chosen approach: **player submissions**. Players upload photos of pieces they own, state the brand, and tick a checkbox giving uknowball permission to use the photo. This also builds the community.
- Possible later extras: eBay Browse API listings (official API, affiliate links via eBay Partner Network) and photos from resellers who give permission.

## Game flow
1. Player signs up and uploads a photo + brand + permission checkbox.
2. Photo goes to a moderation queue (auto-check + admin review).
3. Approved photos enter the game pool.
4. One daily set of 5 photos for everyone: photo + 4 brand options, then score, streak and a shareable result.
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
- Built (supabase/migrations/20261121100000_mode_leaderboards.sql): mode_leaderboards(p_limit) returns the top players of each mode by total score in that mode (rank 1 = champion). The leaderboard page shows all three side by side. Replaced 2026-12-05 by leaderboards() (daily migration).
- Built (supabase/migrations/20261121200000_mode_rework_brands.sql): syncs brands with src/data/brands.ts (89 brands). A brand's modes = the modes of its photos; brands without photos keep their brands.ts section; streetwear is in no mode.
- Built (supabase/migrations/20261124000000_categories.sql): submissions.category (kind of piece) + review_submission(..., p_category).
- Built (supabase/migrations/20261205000000_moderation.sql): submissions.moderation (jsonb: text, logos, unsafe) from the automatic check; text_detected = text or logo found.
- Built (supabase/migrations/20261204000000_collabs.sql): submissions.collab_brand_ids (up to 2 extra brands for a collaboration, checked by a trigger), review_submission(..., p_collab_brand_ids), and the brands Kiko Kostadinov and Asics.
- Built (supabase/migrations/20261206000000_daily.sql): dailies (the set of each day, holds the answers, no public read), daily_plays (one per player per day: answers, results, score, started/finished), answer_daily() (checks and saves one answer, updates score and streak after the last round), leaderboards() (today + all time). Drops record_game() and mode_leaderboards(). games.mode can be 'daily'.

## Non-code requirements
- Upload terms page (uploader owns the photo and grants a usage license), linked from the upload checkbox
- Takedown / report contact for stolen photos
- Brand verification: admin review + "report wrong brand" button
- Privacy policy (GDPR, EU players)

## Build order
1. Game only: playable rounds with ~30 sample items, score, share result
2. Accounts: login, streaks, leaderboard
3. Uploads + moderation: upload form, review queue, admin page
   - Done 2026-11-22: upload page (/upload) and POST /api/uploads.
     - The browser shrinks the photo to max 2000px JPEG (Vercel's 4.5 MB body limit). Drawing it on a canvas also drops EXIF and GPS.
     - The server checks login, Turnstile (only when TURNSTILE_SECRET_KEY is set), brand, mode, terms version and the pending limit.
     - Sharp then auto-rotates, fits the photo inside 1200x1600 and saves WebP with no metadata. The file gets a random name in the "photos" bucket and the row is "pending".
     - The page also lists the player's own uploads with their status.
     - Needs SUPABASE_SECRET_KEY in .env.local and in Vercel. Without it the route answers "unavailable".
   - Done 2026-11-22: sticker editor (src/components/sticker_editor.tsx, plain pointer events, no canvas library).
     - Bone patch, blood patch (public/images/stickers, 2:1) and blur boxes. Drag to move, corner square to resize, top square to rotate, plus keyboard controls.
     - Limits in src/lib/uploads/stickers.ts: max 8 stickers, 15% of the photo each, 35% in total. The server checks them again.
     - Positions are fractions of the photo. process_photo.ts bakes them in with Sharp (blur via a dest-in mask, patches via one SVG overlay).
     - A blur box was chosen over a free-hand blur brush: simpler, and the same on screen and on the server.
   - Profile shows the upload count (all submissions, plus how many are in the game).
   - Done 2026-11-22: admin review page (/admin, src/components/admin_view.tsx).
     - Tabs: waiting / in the game / rejected / removed, with counts. The waiting tab is oldest first.
     - Each card shows the photo (click for full size), brand, era, @uploader, dates, terms version and the "readable text found" flag.
     - The admin can change brand and mode, add a note, then approve or reject. Approved photos can be saved or removed from the game; rejected or removed ones can be approved again.
     - Runs with the admin's own login: RLS + review_submission() do the checks, no secret key needed. A header "Admin" link shows for admins only.
     - Make someone an admin: `update public.profiles set is_admin = true where username = '...';`
   - Done 2026-11-22: approved photos are in the game.
     - Replaced 2026-12-05 by the daily set (see "Daily game" below): /api/pool and make_game are gone. src/lib/daily/pool.ts reads approved uploads with the secret key.
     - Upload brands also become answer options for that mode. "Photo by @username" shows under the photo after answering.
     - Photos are shown with object-contain (uploads can be any shape). next.config allows next/image to load from Supabase Storage.
     - Fixed by the daily game: answers are checked on the server.
   - Done 2026-11-24: answer options match the kind of piece.
     - Every photo has a category (src/lib/game/categories.ts): tops, bottoms, outerwear, dress (incl. full looks), tailoring, footwear, bags, accessories.
     - BRAND_CATEGORIES in src/data/brands.ts lists what each brand is known for (not every licensed product): Lacoste = tops, Timberland = footwear, Levi's = tops/bottoms/outerwear...
     - wrong_options() in src/lib/game/options.ts picks, best first: brands in the mode that make that category, then brands from other modes that make it, then any brand in the mode. Every sample photo fills all 3 options from its own mode.
     - Uploads: the uploader picks "What is it?" and the admin can change it. submissions.category was added in supabase/migrations/20261124000000_categories.sql, which also gives review_submission() a p_category parameter. Uploads from before have none, and any brand is allowed for them.
     - When adding a brand to brands.ts, also add it to BRAND_CATEGORIES (TypeScript enforces this).
   - Done 2026-11-24: reports.
     - After answering, player photos show "Report this photo" (src/components/report_form.tsx). Reasons: wrong brand (with an optional suggested brand), brand visible, stolen photo, inappropriate, other, plus an optional note.
     - Players must be logged in. Reports are inserted straight into public.reports; RLS allows reporting only as yourself, once per photo and reason.
     - /admin has a "Reports" tab (src/components/admin_reports.tsx) with open reports grouped by photo, most reported first. Actions: save brand and close (prefilled with the suggestion), remove from game, dismiss. Closed reports become resolved or dismissed.
     - Game keyboard shortcuts ignore typing in form fields, so the report note doesn't trigger 1-4 or Enter.
   - Done 2026-12-04: collaboration pieces.
     - The brand picker (src/components/brand_picker.tsx) has a "+" button that adds up to 2 more brands. Used on /upload and in the admin review cards.
     - In the game a collab round's right option reads "Main × Other" (Round.answer). The wrong options are made-up pairs of other brands, so the "×" doesn't give it away. The real collab brands never appear in a wrong option.
     - /api/uploads checks the collab list (whole ids, no repeats, not the main brand, all exist). /api/pool sends collab names as GameItem.collab.
   - Done 2026-12-04: contact email is uknowball.contact@gmail.com (src/data/legal.ts). Turnstile keys are in .env.local and Vercel.
   - Done 2026-12-04: privacy policy covers uploads, reports, Turnstile, the Google sign-in script, legal bases, retention and US transfers (src/components/privacy_view.tsx). Update it whenever the site starts collecting something new (e.g. text detection, email).
     - It promises that deleting an account also deletes the uploaded photo files. Deleting a profile cascades to submissions and reports, but NOT to files: on an account deletion request, also delete the user's files in Supabase -> Storage -> photos (the image_path of each submission) before deleting the profile.
   - Done 2026-12-04: automatic photo check with Google Cloud Vision (src/lib/uploads/vision.ts), chosen over AWS Rekognition and Sightengine because it also finds logos without text, its free tier doesn't expire and the Google Cloud project already existed.
     - Runs in /api/uploads at the same time as the storage upload: two requests in parallel: TEXT_DETECTION + SAFE_SEARCH_DETECTION on the EU endpoint (eu-vision.googleapis.com), LOGO_DETECTION on the global endpoint (the EU one rejects logo detection). If either fails, moderation is null. 3 units per photo, 1,000 free per check per month.
     - It checks a copy with the logo patches drawn as plain colour blocks (process_photo returns `check`), because the patches say "uknowball". The copy is never stored.
     - Never blocks an upload. Without GOOGLE_VISION_API_KEY, or on an error/timeout (8s), moderation stays null ("not checked").
     - The admin card shows the text found, logos with scores, and adult/racy/violence warnings.

## Daily game (2026-12-05)
- One set of 5 photos a day, the same for everyone: 1 everyday, 2 luxury, 2 avant-garde, easiest first (DAILY_MODES in src/lib/daily/types.ts). A new set starts at midnight Europe/Helsinki.
- No unlimited play. Modes are internal only (used to build the set and by the admin); the site never shows them. Uploads don't ask for a mode: the admin sets it.
- The set is made on the first request of the day (src/lib/daily/store.ts, make_daily.ts) and saved in public.dailies, then never changes. Photos never shown before come first, player uploads before samples; after that, the one shown longest ago. A garment is never twice in one set.
- GET /api/daily sends photos and options only, never answers (plus a logged-in player's earlier answers of today). POST /api/daily/answer checks one answer and returns the reveal.
  - Logged in: answer_daily() saves it, rounds in order, retry-safe. A play started before midnight can be finished the next day.
  - Guest: only checked, nothing saved. Progress is kept in localStorage (src/lib/daily/local.ts, current day only).
- Home page: one daily card (carousel of 4 random avant-garde photos, set number, progress, play button, countdown) and under it a Today / All time leaderboard. /play is the game.
- Needs SUPABASE_SECRET_KEY; without it /api/daily answers "unavailable".

## Login with Google (2026-11-24)
- The login page uses Google's own "Sign in with Google" button (src/components/google_button.tsx, Google Identity Services) plus supabase.auth.signInWithIdToken with a nonce. Login happens on our site, so Google's pop-up names our domain instead of <project>.supabase.co.
- Needs NEXT_PUBLIC_GOOGLE_CLIENT_ID (the same Web client ID as in Supabase -> Auth -> Google). Without it, the old signInWithOAuth redirect is used.
- The site's origins must be listed under Authorized JavaScript origins in Google Cloud (live URL, http://localhost:3000, http://localhost).
- The button is drawn by Google, so it doesn't follow the gothic button style (Google's branding rules).
- Its language follows the site language when the page loads.
- To show "uknowball" + logo instead of the domain: Google Cloud -> Branding + brand verification (easier with an own domain).
   - Tag-cover stickers: before submitting, the player can drag, resize and rotate uknowball logo stickers (and a blur brush) over tags/logos (e.g. react-konva).
   - The browser sends the photo + sticker positions; the server bakes them in with Sharp, so the editor can't be bypassed.
   - Store only the stickered version, never the original (the answer can't leak).
   - Cap sticker size / covered area so the piece stays playable.
   - Moderation: text detection (e.g. AWS Rekognition) flags photos with readable tags for admin review; add "brand visible" as a report reason.
   - Sticker design: simplified logo badge on a solid blood or bone patch.
4. Growth: daily challenge (done 2026-12-05), difficulty levels, profiles, uploader badges

## Backlog (added 2026-11-21)

1. **Rework game modes so photos and brands match each mode's style.** Done 2026-11-21.
   - avant-garde = experimental designers; luxury = big fashion houses; everyday = plain, wearable basics (workwear, denim, boots, sneakers, outdoor). No loud designer names in everyday.
   - Answer options are no longer a hand-written list: a mode's options are the brands with at least one photo in that mode (mode_brands() in src/lib/game/options.ts), so every option can also be the answer.
   - Mode thumbnails: avant-garde unchanged, luxury = Chanel suit, everyday = worn Levi's 501s.
2. **More brands and photos per mode.** First pass done 2026-11-21 (60 CC-licensed Wikimedia Commons photos, logos and labels blurred).
   - Now: avant-garde 48 photos / 28 brands, luxury 31 / 24, everyday 29 / 18 (Vans, Adidas, New Balance and Timberland removed 2026-12-01: logo is the design).
   - Most new brands have one photo each. Next: more photos per brand.
   - No open-licensed photos found yet for: Ann Demeulemeester, Number (N)ine, CCP, BBS, Miu Miu, Fred Perry, Champion, and the streetwear brands.
   - Done 2026-12-07: menswear balance. The sample set is about 70% menswear, 30% womenswear (76 / 32 of 108).
     - 33 men's photos added (CC BY / BY-SA / CC0 from Flickr and Wikimedia Commons; many from the reseller account "Menswear Market" on Flickr, CC BY 2.0). 46 women's photos removed.
     - Women's pieces stay mainly for brands with no open-licensed men's photo found (CDG, Issey Miyake, Chanel, Schiaparelli...). Keep the 70/30 balance when adding photos.
     - Dior photos are Hedi Slimane era Dior Homme only (brand shown as "Dior"). Three so far: a suit and the coated skinny jeans (two views, one group). Searched 2026-12-07: Openverse, Flickr (incl. Japanese terms), Wikimedia Commons and Europeana have no other open-licensed Hedi era Dior Homme photos; the rest is runway, celebrities or perfume.
     - Skipped: Undercover "Twin Peaks at Nordstrom" Flickr photos (re-posted Nordstrom product shots, license not trustworthy) and anything where a logo pattern is the design (Burberry check, Gucci horsebit / GG).
     - p_981a98da0c.webp (old moschino_01) is no longer in the game but was kept because it is in the 2026-12-07 daily set. Delete it and its credits entry from 2026-12-08.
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
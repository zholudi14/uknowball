# uknowball

A guessing game about archive fashion. Players see a photo of a piece, with tags and logos covered, and pick the brand from four options.

Players can also upload photos of pieces they own. An admin reviews each upload before it goes into the game.

Live: https://uknowball-henna.vercel.app


## Features

- **One daily set:** 5 photos a day, the same for everyone (1 everyday, 2 luxury, 2 avant-garde, easiest first). A new set starts at midnight Helsinki time.
- **Server-checked answers:** the right brand only reaches the browser after the player has chosen, so scores can't be faked.
- **Believable answer options:** wrong options come from brands of the same style that make the same kind of piece (no sneaker brand offered for a coat).
- **Accounts:** email one-time link or Google sign-in, with score, daily streaks and two leaderboards (today and all time). Guests can play too; their progress stays in the browser.
- **Modes are internal:** avant-garde, luxury and everyday sort photos for the daily set. Players never see them; the admin sets them.
- **Player uploads:**
  - The photo is shrunk in the browser.
  - The player covers tags and logos with stickers or blur boxes.
  - The server bakes the stickers in, strips EXIF and GPS data, and saves a WebP.
  - Collab pieces can name up to 3 brands.
- **Moderation:**
  - `/admin` page with the review queue (approve, reject, fix the brand, mode and kind of piece).
  - Player reports (wrong brand, brand visible, stolen photo, ...).
  - Cloudflare Turnstile against bots.
  - Google Cloud Vision checks every upload for readable text, brand logos and unsafe content, and warns the admin. It never blocks an upload.
- **Two languages:** English and Russian.


## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database, auth, photo storage | Supabase (Postgres + RLS, Auth, Storage) |
| Image processing | Sharp |
| Anti-bot | Cloudflare Turnstile |
| Automatic photo check | Google Cloud Vision (EU endpoint for text + safe search, global for logos) |
| Hosting | Vercel (deploys every push to `main`) |


## Running it locally

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values, see below
npm run dev                  # http://localhost:3000
```

The game works without any keys: it then plays with the built-in sample photos only. Accounts, uploads and the admin page need Supabase.

Other scripts:

```bash
npm run build   # production build
npm run lint    # ESLint
npx tsc --noEmit   # type check
```


## Environment variables

Put them in `.env.local` for local work. **Add every one to Vercel too** (Project → Settings → Environment Variables), then redeploy. `NEXT_PUBLIC_` values are built into the page, so they only change after a new build.

| Variable | Needed for | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Accounts, uploads, admin | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Accounts, uploads, admin | Same page (publishable key) |
| `SUPABASE_SECRET_KEY` | Uploads and player photos in the game (server only) | Same page (secret key). **Never expose it.** |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in button | Google Cloud → APIs & Services → Credentials (the Web client ID also set in Supabase) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Anti-bot check on uploads | Cloudflare → Turnstile |
| `TURNSTILE_SECRET_KEY` | Anti-bot check on uploads (server only) | Same widget |
| `GOOGLE_VISION_API_KEY` | Automatic photo check (server only) | Google Cloud → APIs & Services → Credentials → API key, restricted to the Cloud Vision API |

**What happens without a key:**
- **No Google client ID:** login falls back to Supabase's redirect.
- **No Turnstile keys:** the anti-bot check is skipped.
- **No secret key:** `/api/uploads` answers "unavailable".
- **No Vision key:** uploads still work, but show as "not checked" in `/admin`.

For local work you can use Cloudflare's test keys, which always pass:
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA`
- `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`

`.env.example` also lists `RESEND_API_KEY`. Nothing uses it yet.


## Supabase setup

1. Create a Supabase project, in an EU region (the privacy policy says data is stored in the EU).
2. Run the migrations in `supabase/migrations/` **in order**: Dashboard → SQL Editor → paste the file → Run.

   | File | Adds |
   |---|---|
   | `20261115000000_accounts.sql` | Profiles, games, `record_game()` (scores and streaks) |
   | `20261121000000_uploads.sql` | Brands, submissions, reports, admins, the `photos` bucket |
   | `20261121100000_mode_leaderboards.sql` | `mode_leaderboards()` |
   | `20261121200000_mode_rework_brands.sql` | Syncs brands with `src/data/brands.ts` |
   | `20261124000000_categories.sql` | Kind of piece on submissions |
   | `20261204000000_collabs.sql` | Collab brands, Kiko Kostadinov, Asics |
   | `20261205000000_moderation.sql` | Results of the automatic photo check |
   | `20261206000000_daily.sql` | Daily sets and plays, `answer_daily()`, `leaderboards()`; removes `record_game()` and `mode_leaderboards()` |

3. Set up login under **Authentication**:
   - **URL Configuration:** set the Site URL to the live URL, and add `http://localhost:3000/auth/callback` and `<live URL>/auth/callback` as redirect URLs.
   - **Providers → Google:** turn it on with the Google Web client ID and secret. In Google Cloud, also add the live URL, `http://localhost:3000` and `http://localhost` as Authorized JavaScript origins.
4. Make yourself an admin (after signing up once on the site):

   ```sql
   update public.profiles set is_admin = true where username = 'your_username';
   ```

   The ☰ menu then shows an **Admin** link.


## Project structure

```
src/
  app/                 pages (App Router) and API routes
    api/uploads/       POST: receives an upload, bakes stickers, saves a pending submission
    api/daily/         GET: today's set (no answers); POST answer/: checks one answer
    play/              the game
    admin/  upload/  leaderboard/  profile/  login/  privacy/  terms/
  components/          UI (header, game, upload form, sticker editor, admin, ...)
  data/
    brands.ts          every brand + what kind of pieces each makes
    sample_items.ts    built-in sample photos (public/images/test)
    legal.ts           contact email, upload terms version
  lib/
    daily/             the day (Helsinki), building and storing the daily set, guest progress
    game/              answer options (options.ts), kinds of piece
    uploads/           photo shrinking, sticker limits, Sharp processing, Turnstile
    supabase/          browser, server and secret-key clients
    i18n/              English and Russian text (dictionary.ts)
supabase/migrations/   database schema, run by hand in the SQL Editor
public/images/         logo, sticker images, sample photos
```


## Content rules

These apply to sample photos and to uploads approved in `/admin`.

- **No copyrighted photos:** no runway, lookbook or editorial images. Don't scrape Vinted, Depop, Google Images and similar sites.
- **Sample photos** are openly licensed (Wikimedia Commons), with logos and labels blurred.
- **No pieces where the design is the logo:** for example the Vans side stripe or Adidas three stripes.
- **No readable branding:** no photo where a logo or brand text can still be read after blurring.


## Code style

- File names: lowercase and short, with `_` instead of `-` (`brand_picker.tsx`).
- Design: gothic look with sharp corners and no gradients on components. Use only the three palette colours (silver `#666565`, bone `#f2e9e9`, blood `#380606`), defined in `src/app/globals.css`.
- Adding a brand:
  - Add it to `BRANDS` and `BRAND_CATEGORIES` in `src/data/brands.ts` (TypeScript checks both).
  - Insert it into `public.brands` with a new migration.
- Every interface text needs both an English and a Russian version in `src/lib/i18n/dictionary.ts`.
- When the site starts collecting new data, update the privacy policy in `src/components/privacy_view.tsx`.

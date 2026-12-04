// Shared between the upload page (browser) and /api/uploads (server).


// What the upload route can answer with. The upload page shows a message for each.
export type UploadErrorCode =
  | "unavailable"   // server has no secret key yet
  | "login"         // not logged in
  | "turnstile"     // anti-spam check failed
  | "photo"         // no photo sent
  | "invalid"       // not a readable JPEG / PNG / WebP / AVIF, or too big
  | "small"         // shorter side under MIN_SIDE
  | "brand"
  | "category"
  | "mode"
  | "stickers"      // sticker list broken or covers too much
  | "permission"    // terms box not ticked
  | "terms"         // terms changed since the page loaded
  | "too_many"      // MAX_PENDING photos already waiting
  | "server";


// Same limit as the trigger in supabase/migrations/20261121000000_uploads.sql.
export const MAX_PENDING = 10;


// The browser shrinks photos before sending (see shrink_photo.ts), so real
// uploads are far smaller. Vercel rejects request bodies over 4.5 MB.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;


// Collaborations: besides the main brand, a photo can name up to this many
// other brands. Same limit as supabase/migrations/20261204000000_collabs.sql.
export const MAX_COLLAB_BRANDS = 2;


// "Junya Watanabe × Levi's": main brand first.
export function collab_name(brand: string, collab: readonly string[] = []): string {
  return [brand, ...collab].join(" × ");
}


// Shorter side of a photo, in px. Smaller photos are too blurry to play.
export const MIN_SIDE = 600;


export type SubmissionStatus = "pending" | "approved" | "rejected" | "removed";


export type MySubmission = {
  id: string;
  image_path: string;
  status: SubmissionStatus;
  era: string | null;
  created_at: string;
  collab_brand_ids: number[];
  brands: { name: string } | null;
};

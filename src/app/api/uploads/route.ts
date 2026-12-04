// POST /api/uploads: a logged-in player sends one photo for review.
//
// Form fields: photo (file), brand_id (main brand), collab_brand_ids (JSON list of
// other brand ids for a collaboration, may be empty), category, mode, era (optional), permission ("yes"),
// terms_version, turnstile (anti-spam token), stickers (JSON, see stickers.ts).
//
// The server bakes the stickers in and re-encodes the photo with Sharp
// (no EXIF/GPS), stores only that covered version in the
// "photos" bucket under a random name and adds a "pending" submission.
// Google Cloud Vision checks the photo for text, logos and unsafe content at
// the same time (vision.ts); the result is a hint for the admin, never a block.
// Errors come back as { error: code }; the upload page shows the message.

import { randomUUID } from "node:crypto";

import { TERMS_VERSION } from "@/data/legal";
import { is_category } from "@/lib/game/categories";
import { is_mode } from "@/lib/game/types";
import { ADMIN_CONFIGURED, create_admin_client } from "@/lib/supabase/admin";
import { create_client } from "@/lib/supabase/server";
import { PhotoError, process_photo } from "@/lib/uploads/process_photo";
import { parse_stickers } from "@/lib/uploads/stickers";
import { verify_turnstile } from "@/lib/uploads/turnstile";
import { branding_found, check_photo } from "@/lib/uploads/vision";
import { MAX_COLLAB_BRANDS, MAX_PENDING, MAX_UPLOAD_BYTES, type UploadErrorCode } from "@/lib/uploads/types";


function fail(error: UploadErrorCode, status: number) {
  return Response.json({ error }, { status });
}


export async function POST(request: Request) {
  if (!ADMIN_CONFIGURED) {
    return fail("unavailable", 503);
  }


  // Who is uploading (from the login cookie).
  const supabase = await create_client();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return fail("login", 401);
  }


  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return fail("photo", 400);
  }


  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  if (!(await verify_turnstile(read_text(form, "turnstile"), ip))) {
    return fail("turnstile", 400);
  }


  // Check the fields before doing any image work.
  const photo = form.get("photo");

  if (!(photo instanceof File) || photo.size === 0) {
    return fail("photo", 400);
  }

  if (photo.size > MAX_UPLOAD_BYTES) {
    return fail("invalid", 413);
  }

  const brand_id = Number(read_text(form, "brand_id"));

  if (!is_id(brand_id)) {
    return fail("brand", 400);
  }

  const collab_brand_ids = parse_collab(read_text(form, "collab_brand_ids"), brand_id);

  if (!collab_brand_ids) {
    return fail("brand", 400);
  }

  const category = read_text(form, "category") ?? "";

  if (!is_category(category)) {
    return fail("category", 400);
  }

  const mode = read_text(form, "mode") ?? "";

  if (!is_mode(mode)) {
    return fail("mode", 400);
  }

  const era = (read_text(form, "era") ?? "").trim().slice(0, 40) || null;

  if (read_text(form, "permission") !== "yes") {
    return fail("permission", 400);
  }

  if (read_text(form, "terms_version") !== TERMS_VERSION) {
    return fail("terms", 409);
  }


  let stickers;

  try {
    stickers = parse_stickers(JSON.parse(read_text(form, "stickers") || "[]"));
  } catch {
    stickers = null;
  }

  if (!stickers) {
    return fail("stickers", 400);
  }


  const admin = create_admin_client();


  // Every brand (main + collab) must exist.
  const { data: found } = await admin
    .from("brands")
    .select("id")
    .in("id", [brand_id, ...collab_brand_ids]);

  if ((found?.length ?? 0) !== 1 + collab_brand_ids.length) {
    return fail("brand", 400);
  }


  // The database trigger enforces this too; checking first gives a clear message.
  const { count } = await admin
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "pending");

  if ((count ?? 0) >= MAX_PENDING) {
    return fail("too_many", 429);
  }


  let processed;

  try {
    processed = await process_photo(Buffer.from(await photo.arrayBuffer()), stickers);
  } catch (error) {
    if (error instanceof PhotoError) {
      return fail(error.code, 400);
    }

    console.error("upload: processing failed", error);
    return fail("server", 500);
  }


  // Random file name: says nothing about the uploader or the brand.
  const image_path = `${randomUUID()}.webp`;

  // Store the photo and run the automatic check at the same time.
  const [{ error: storage_error }, moderation] = await Promise.all([
    admin.storage.from("photos").upload(image_path, processed.data, { contentType: "image/webp" }),
    check_photo(processed.check),
  ]);

  if (storage_error) {
    console.error("upload: storage failed", storage_error);
    return fail("server", 500);
  }


  const { data: submission, error: insert_error } = await admin
    .from("submissions")
    .insert({
      user_id: user.id,
      brand_id,
      collab_brand_ids,
      category,
      era,
      mode,
      image_path,
      width: processed.width,
      height: processed.height,
      permission_granted: true,
      terms_version: TERMS_VERSION,
      text_detected: branding_found(moderation),
      moderation,
    })
    .select("id")
    .single();

  if (insert_error) {
    // Don't leave an orphan file behind.
    await admin.storage.from("photos").remove([image_path]);

    if (insert_error.message.includes("too many pending")) {
      return fail("too_many", 429);
    }

    console.error("upload: insert failed", insert_error);
    return fail("server", 500);
  }


  return Response.json({ id: submission.id }, { status: 201 });
}


function is_id(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0;
}


// The collab brand list: whole ids, none twice, not the main brand,
// at most MAX_COLLAB_BRANDS. Missing field = no collab. null = broken.
function parse_collab(text: string | null, brand_id: number): number[] | null {
  let list: unknown;

  try {
    list = JSON.parse(text || "[]");
  } catch {
    return null;
  }

  if (!Array.isArray(list) || list.length > MAX_COLLAB_BRANDS || !list.every(is_id)) {
    return null;
  }

  if (new Set([brand_id, ...list]).size !== 1 + list.length) {
    return null;
  }

  return list;
}


function read_text(form: FormData, key: string): string | null {
  const value = form.get(key);

  return typeof value === "string" ? value : null;
}

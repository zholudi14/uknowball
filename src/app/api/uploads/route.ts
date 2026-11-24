// POST /api/uploads: a logged-in player sends one photo for review.
//
// Form fields: photo (file), brand_id, category, mode, era (optional), permission ("yes"),
// terms_version, turnstile (anti-spam token), stickers (JSON, see stickers.ts).
//
// The server bakes the stickers in and re-encodes the photo with Sharp
// (no EXIF/GPS), stores only that covered version in the
// "photos" bucket under a random name and adds a "pending" submission.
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
import { MAX_PENDING, MAX_UPLOAD_BYTES, type UploadErrorCode } from "@/lib/uploads/types";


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

  if (!Number.isInteger(brand_id) || brand_id <= 0) {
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


  const { data: brand } = await admin
    .from("brands")
    .select("id")
    .eq("id", brand_id)
    .maybeSingle();

  if (!brand) {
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

  const { error: storage_error } = await admin.storage
    .from("photos")
    .upload(image_path, processed.data, { contentType: "image/webp" });

  if (storage_error) {
    console.error("upload: storage failed", storage_error);
    return fail("server", 500);
  }


  const { data: submission, error: insert_error } = await admin
    .from("submissions")
    .insert({
      user_id: user.id,
      brand_id,
      category,
      era,
      mode,
      image_path,
      width: processed.width,
      height: processed.height,
      permission_granted: true,
      terms_version: TERMS_VERSION,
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


function read_text(form: FormData, key: string): string | null {
  const value = form.get(key);

  return typeof value === "string" ? value : null;
}

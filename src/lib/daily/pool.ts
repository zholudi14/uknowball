// Every photo that can be in a daily set: the sample items plus approved
// player uploads (server only: these hold the answers).
//
// Submissions aren't readable from the browser (they include the answer,
// the uploader's id and rejected photos), so they are read with the secret key.

import type { SupabaseClient } from "@supabase/supabase-js";

import { SAMPLE_ITEMS } from "@/data/sample_items";
import { is_category } from "@/lib/game/categories";
import { is_mode, type GameItem } from "@/lib/game/types";


// Plenty for now.
const MAX_UPLOADS = 2000;


type UploadRow = {
  id: string;
  image_path: string;
  era: string | null;
  mode: string | null;
  category: string | null;
  collab_brand_ids: number[] | null;
  brand: { name: string } | null;
  uploader: { username: string } | null;
};


export function sample_pool(): GameItem[] {
  return SAMPLE_ITEMS;
}


// Approved uploads as game items. Any problem: an empty list (samples only).
export async function upload_pool(admin: SupabaseClient): Promise<GameItem[]> {
  const { data, error } = await admin
    .from("submissions")
    .select("id, image_path, era, mode, category, collab_brand_ids, brand:brands(name), uploader:profiles!user_id(username)")
    .eq("status", "approved")
    .order("reviewed_at", { ascending: false })
    .limit(MAX_UPLOADS);

  if (error) {
    console.error("daily: uploads query failed", error);
    return [];
  }


  const rows = data as unknown as UploadRow[];


  // Names of collab brands (an id list has no join, so look them up once).
  const collab_ids = [...new Set(rows.flatMap((row) => row.collab_brand_ids ?? []))];
  const brand_name = new Map<number, string>();

  if (collab_ids.length > 0) {
    const { data: brands } = await admin.from("brands").select("id, name").in("id", collab_ids);

    for (const brand of brands ?? []) {
      brand_name.set(brand.id, brand.name);
    }
  }


  return rows
    .filter((row) => row.brand && row.mode && is_mode(row.mode))
    .map((row) => ({
      id: `upload_${row.id}`,
      image: admin.storage.from("photos").getPublicUrl(row.image_path).data.publicUrl,
      brand: row.brand!.name,
      piece: row.era ?? "",
      category: row.category && is_category(row.category) ? row.category : null,
      group: `upload_${row.id}`,
      modes: [row.mode as GameItem["modes"][number]],
      credit: row.uploader?.username,
      submission_id: row.id,
      collab: (row.collab_brand_ids ?? []).flatMap((id) => brand_name.get(id) ?? []),
    }));
}

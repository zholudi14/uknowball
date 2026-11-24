// GET /api/pool?mode=luxury: approved player uploads for one mode, as game items.
//
// Submissions aren't readable from the browser (they include the answer,
// the uploader's id and rejected photos), so the server reads them with the
// secret key and returns only what a round needs.
// Cached for a minute at the edge: approving a photo shows up within ~1 minute.

import { is_category } from "@/lib/game/categories";
import { is_mode, type GameItem } from "@/lib/game/types";
import { ADMIN_CONFIGURED, create_admin_client } from "@/lib/supabase/admin";


// Plenty for now; random picks happen in the browser.
const MAX_ITEMS = 500;


type PoolRow = {
  id: string;
  image_path: string;
  era: string | null;
  category: string | null;
  brand: { name: string } | null;
  uploader: { username: string } | null;
};


export async function GET(request: Request) {
  const mode = new URL(request.url).searchParams.get("mode") ?? "";

  if (!is_mode(mode)) {
    return Response.json({ error: "mode" }, { status: 400 });
  }

  // No secret key (e.g. local without .env.local): sample items only.
  if (!ADMIN_CONFIGURED) {
    return Response.json({ items: [] });
  }


  const admin = create_admin_client();

  const { data, error } = await admin
    .from("submissions")
    .select("id, image_path, era, category, brand:brands(name), uploader:profiles!user_id(username)")
    .eq("status", "approved")
    .eq("mode", mode)
    .order("reviewed_at", { ascending: false })
    .limit(MAX_ITEMS);

  if (error) {
    console.error("pool: query failed", error);
    return Response.json({ items: [] }, { status: 500 });
  }


  const items: GameItem[] = (data as unknown as PoolRow[])
    .filter((row) => row.brand)
    .map((row) => ({
      id: `upload_${row.id}`,
      image: admin.storage.from("photos").getPublicUrl(row.image_path).data.publicUrl,
      brand: row.brand!.name,
      piece: row.era ?? "",
      category: row.category && is_category(row.category) ? row.category : null,
      group: `upload_${row.id}`,
      modes: [mode],
      credit: row.uploader?.username,
      submission_id: row.id,
    }));


  return Response.json(
    { items },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}

// Public URL of an uploaded photo in the "photos" bucket.

import { create_client } from "@/lib/supabase/client";


export function photo_url(path: string): string {
  return create_client().storage.from("photos").getPublicUrl(path).data.publicUrl;
}

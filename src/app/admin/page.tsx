import type { Metadata } from "next";

import { AdminView } from "@/components/admin_view";


// Keep the admin page out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};


export default function AdminPage() {
  return <AdminView />;
}

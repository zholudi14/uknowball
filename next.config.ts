import type { NextConfig } from "next";

// Player photos live in Supabase Storage; next/image may load them from there.
const SUPABASE_HOST = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;


const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    remotePatterns: SUPABASE_HOST
      ? [{ protocol: "https", hostname: SUPABASE_HOST, pathname: "/storage/v1/object/public/photos/**" }]
      : [],
  },

  // The old per-mode game pages (shared links) now open the daily game.
  async redirects() {
    return [{ source: "/play/:mode", destination: "/play", permanent: true }];
  },

  // The upload route reads the sticker images from disk to bake them in.
  outputFileTracingIncludes: {
    "/api/uploads": ["./public/images/stickers/*.png"],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

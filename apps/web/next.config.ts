import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: [
    "@aigardenplanner/types",
    "@aigardenplanner/db",
    "@aigardenplanner/ai",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default config;

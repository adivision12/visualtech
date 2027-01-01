import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Addresses from before lessons were grouped by subject and level.
  redirects: async () => [
    { source: "/lessons", destination: "/dsa", permanent: true },
    {
      source: "/lessons/:lesson",
      destination: "/dsa/fundamentals/:lesson",
      permanent: true,
    },
  ],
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

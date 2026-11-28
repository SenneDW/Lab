import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@lab/shared"],
  cacheComponents: true,
  partialPrefetching: true,
  // The "Opslag of extra's?" page was folded into the raise page.
  async redirects() {
    return [{ source: "/vergelijk", destination: "/", permanent: true }];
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

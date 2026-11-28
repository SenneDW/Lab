import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@lab/shared"],
  // lab.sennedewever.be is the main address; the root domain and www point here.
  async redirects() {
    return ["sennedewever.be", "www.sennedewever.be"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://lab.sennedewever.be/:path*",
      permanent: false,
    }));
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  async redirects() {
    return [
      // A builder link without a step opens the first step.
      { source: "/build/:key", destination: "/build/:key/couple", permanent: false },
    ];
  },
  images: {
    // Only the sample photos and photos uploaded in the builder are optimised.
    localPatterns: [
      { pathname: "/samples/**", search: "" },
      { pathname: "/media/**", search: "" },
    ],
  },
  partialPrefetching: true,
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

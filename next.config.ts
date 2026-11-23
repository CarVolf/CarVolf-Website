import type { NextConfig } from "next";

// Static export for Firebase Hosting (free plan): `next build` writes the site to out/.
// Security headers (CSP and friends) are set by Firebase Hosting in firebase.json.
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

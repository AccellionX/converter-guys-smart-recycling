import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Fully interactive client demo — avoid blocking prerender on pathname/search hooks
  cacheComponents: false,
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

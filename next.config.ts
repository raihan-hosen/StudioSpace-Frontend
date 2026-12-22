import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

/**
 * Standalone deployments (Vercel) install dependencies inside `client/`, so the
 * project itself is the Turbopack root. In the local hoisted dev workspace the
 * packages live one level up, so point there to keep local builds working.
 */
const turbopackRoot = existsSync(path.join(__dirname, "..", "node_modules", "next"))
  ? path.join(__dirname, "..")
  : __dirname;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Art direction images are pre-cropped, sized JPEGs served from /public/images.
    // Skipping the optimizer keeps local/offline and serverless deploys free of a
    // native `sharp` dependency while still using next/image for layout stability.
    unoptimized: true,
  },
  turbopack: {
    root: turbopackRoot,
    rules: {
      // Tailwind CSS v4 through Turbopack (see next/dist/docs → css.md).
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;

import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Art direction images are pre-cropped, sized JPEGs served from /public/images.
    // Skipping the optimizer keeps local/offline and serverless deploys free of a
    // native `sharp` dependency while still using next/image for layout stability.
    unoptimized: true,
  },
  // Monorepo root: `client/.git` is nested inside the workspace, so Next.js would
  // otherwise treat `client/` as the root and fail to resolve `next` and the
  // `@studiospace/shared` workspace package, which both live at the parent
  // (lockfile) directory. See next/dist/docs → turbopack.root.
  turbopack: {
    root: path.join(__dirname, ".."),
    rules: {
      // Tailwind CSS v4 through Turbopack (see next/dist/docs → css.md).
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;

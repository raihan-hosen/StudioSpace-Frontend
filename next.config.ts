import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Monorepo root: `client/.git` is nested inside the workspace, so Next.js would
  // otherwise treat `client/` as the root and fail to resolve `next` and the
  // `@studiospace/shared` workspace package, which both live at the parent
  // (lockfile) directory. See next/dist/docs → turbopack.root.
  turbopack: {
    root: path.join(__dirname, ".."),
  },
};

export default nextConfig;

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

/**
 * Same-origin API proxy.
 *
 * The frontend and API are deployed to different `*.vercel.app` sites, which
 * are separate sites for cookie purposes. Proxying `/api/*` through Next keeps
 * the Better Auth session cookie first-party, so it is actually sent back on
 * subsequent requests. `API_PROXY_TARGET` is server-only (never NEXT_PUBLIC).
 */
const apiProxyTarget = process.env.API_PROXY_TARGET?.trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!apiProxyTarget) return [];
    return [{ source: "/api/:path*", destination: `${apiProxyTarget}/api/:path*` }];
  },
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

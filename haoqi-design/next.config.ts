import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // MDX (project case-study pages) wired up in module 09.
  reactStrictMode: true,
  // hide the dev overlay badge (dev-only cosmetic; no effect on production)
  devIndicators: false,
};

export default nextConfig;

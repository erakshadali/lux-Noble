import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 1,400+ static pages: fewer prerender workers keeps memory low on small machines.
  experimental: { cpus: 2 },
  // Database drivers must stay outside the bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
};

export default nextConfig;

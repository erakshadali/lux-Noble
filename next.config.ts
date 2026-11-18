import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 1,400+ static pages: fewer prerender workers keeps memory low on small machines.
  experimental: { cpus: 2 },
};

export default nextConfig;

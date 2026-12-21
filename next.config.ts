import type { NextConfig } from "next";
import { ACTIVE } from "./lib/amana/clinics";

const nextConfig: NextConfig = {
  // 1,400+ static pages: fewer prerender workers keeps memory low on small machines.
  experimental: { cpus: 2 },
  // Database drivers must stay outside the bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  // A real clinic deployment (NEXT_PUBLIC_CLINIC=<slug>, root: true) serves the clinic site at the domain root: domain.com/book.
  async rewrites() {
    if (!ACTIVE.root) return [];
    return {
      beforeFiles: [
        { source: "/", destination: "/amana-dental" },
        { source: "/:path((?!api/|_next/|amana-dental|favicon|robots|sitemap).+)", destination: "/amana-dental/:path" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

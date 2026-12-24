import type { NextConfig } from "next";
import { ACTIVE } from "./lib/amana/clinics";
import { ACTIVE as PHYSIO } from "./lib/physio/clinics";

const nextConfig: NextConfig = {
  // 1,400+ static pages: fewer prerender workers keeps memory low on small machines.
  experimental: { cpus: 2 },
  // Database drivers must stay outside the bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  // A real clinic deployment (NEXT_PUBLIC_CLINIC=<slug>, root: true) serves the clinic site at the domain root: domain.com/book.
  // The same works for a physio clinic (NEXT_PUBLIC_PHYSIO_CLINIC=<slug>, root: true): the physio site is served at the domain root.
  async rewrites() {
    if (PHYSIO.root) {
      return {
        beforeFiles: [
          { source: "/", destination: "/physio-demo" },
          { source: "/:path((?!api/|_next/|physio-demo|favicon|robots|sitemap).+)", destination: "/physio-demo/:path" },
        ],
        afterFiles: [],
        fallback: [],
      };
    }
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

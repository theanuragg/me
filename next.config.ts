import type { NextConfig } from "next";

// output: "export" only for production builds. In dev it makes unknown
// slugs throw hard 500s (export param enforcement) instead of clean 404s.
const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "development" ? {} : { output: "export" }),
  images: { unoptimized: true },
  trailingSlash: false,
};

export default nextConfig;

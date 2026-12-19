import type { NextConfig } from "next";

// Static export: Cloudflare Pages builds with `npm run build` and serves the `out` folder.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

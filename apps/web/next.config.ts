import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@sift/core", "@sift/data", "@sift/ai", "@sift/observability"],
  turbopack: {
    root: "/Users/alexjoshua/Sift",
  },
};

export default nextConfig;

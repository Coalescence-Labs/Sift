import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@sift/core", "@sift/data", "@sift/ai", "@sift/db", "@sift/observability"],
};

export default nextConfig;

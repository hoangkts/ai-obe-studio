import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@ai-obe/shared"],
  output: "standalone",
};

export default nextConfig;

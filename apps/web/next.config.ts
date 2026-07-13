import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@komodo/ui", "@komodo/book-model"],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;

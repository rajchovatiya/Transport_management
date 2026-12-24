import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages are shipped as TypeScript source.
  transpilePackages: ["@tx/utils", "@tx/design-tokens"],
  poweredByHeader: false,
};

export default nextConfig;

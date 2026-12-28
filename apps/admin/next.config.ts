import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages are shipped as TypeScript source.
  transpilePackages: ["@tx/utils", "@tx/design-tokens", "@tx/ui"],
  poweredByHeader: false,
  // The admin panel must never be indexed or framed by other sites.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;

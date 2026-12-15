import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is almost entirely per-user (session cookies), so classic dynamic
  // rendering is simpler and more predictable than Cache Components here.
  cacheComponents: false,
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

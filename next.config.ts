import type { NextConfig } from "next";

// GitHub Codespaces: o reencaminhamento de portas altera o Host, por isso as Server Actions
// só aceitam, além da própria origem, o URL exato deste codespace (nunca um wildcard).
const codespaceOrigin =
  process.env.CODESPACE_NAME && process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN
    ? `${process.env.CODESPACE_NAME}-${process.env.PORT || "3000"}.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`
    : null;

const nextConfig: NextConfig = {
  // The app is almost entirely per-user (session cookies), so classic dynamic
  // rendering is simpler and more predictable than Cache Components here.
  cacheComponents: false,
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
      ...(codespaceOrigin ? { allowedOrigins: [codespaceOrigin] } : {}),
    },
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

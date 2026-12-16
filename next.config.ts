import { existsSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";

// GitHub Codespaces: o reencaminhamento de portas altera o Host, por isso as Server Actions
// só aceitam, além da própria origem, o URL exato deste codespace (nunca um wildcard).
// As variáveis nem sempre chegam aos processos arrancados automaticamente, por isso há
// recurso ao ficheiro partilhado do Codespaces (lendo só estas duas chaves).
const CODESPACES_SHARED_ENV = "/workspaces/.codespaces/shared/.env";

function codespaceVar(key: "CODESPACE_NAME" | "GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN") {
  const fromEnv = process.env[key]?.trim();
  if (fromEnv) return fromEnv;
  try {
    const line = readFileSync(CODESPACES_SHARED_ENV, "utf8")
      .split("\n")
      .find((l) => l.startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim().replace(/^["']|["']$/g, "") || undefined;
  } catch {
    return undefined;
  }
}

const codespaceName = codespaceVar("CODESPACE_NAME");
const forwardingDomain = codespaceVar("GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN");
const codespaceOrigin =
  codespaceName && forwardingDomain ? `${codespaceName}-${process.env.PORT || "3000"}.${forwardingDomain}` : null;

// Diagnóstico no arranque (só dentro de um Codespace): qual origem foi autorizada.
if (codespaceOrigin) {
  console.info(`[seed] Codespaces: formulários autorizados para https://${codespaceOrigin}`);
} else if (process.env.CODESPACES === "true" || existsSync("/workspaces/.codespaces")) {
  console.warn("[seed] Codespaces: nome do codespace não encontrado — o login e o registo vão falhar.");
}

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

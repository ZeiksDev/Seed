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

// O reencaminhamento de portas do Codespaces reescreve o cabeçalho Origin para localhost:<porta>,
// por isso, só dentro de um Codespace, essa origem também é aceite. Fora do Codespaces nada muda.
const inCodespace = Boolean(codespaceOrigin) || process.env.CODESPACES === "true" || existsSync("/workspaces/.codespaces");
const codespaceAllowedOrigins = inCodespace
  ? [codespaceOrigin, `localhost:${process.env.PORT || "3000"}`].filter((o): o is string => Boolean(o))
  : [];

// Diagnóstico no arranque (só dentro de um Codespace).
if (inCodespace) {
  console.info(`[seed] Codespaces: formulários autorizados para ${codespaceAllowedOrigins.join(", ")}`);
}

const nextConfig: NextConfig = {
  // The app is almost entirely per-user (session cookies), so classic dynamic
  // rendering is simpler and more predictable than Cache Components here.
  cacheComponents: false,
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
      ...(codespaceAllowedOrigins.length > 0 ? { allowedOrigins: codespaceAllowedOrigins } : {}),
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

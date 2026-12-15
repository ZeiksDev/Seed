import { randomBytes } from "node:crypto";
import { subscribe } from "node:diagnostics_channel";

// Endereço do socket (quem abriu a ligação TCP), para os limites de tentativas por IP.
//
// Os Server Actions não têm acesso ao pedido Node, e o Next só preenche `X-Forwarded-For` com o
// endereço do socket quando o cliente não o envia — por isso esse cabeçalho pode ser falsificado.
// Aqui copiamos `socket.remoteAddress` para um cabeçalho interno logo que o pedido chega
// (canal de diagnóstico oficial do Node `http.server.request.start`, antes de o Next o ler).
// O nome do cabeçalho é aleatório por processo e o valor é sempre reescrito, por isso um cliente
// não o consegue adivinhar nem pré-preencher. É lido em `clientIp()` (`@/lib/rate-limit`).

type PeerGlobals = { seedPeerHeader?: string };
const g = globalThis as unknown as PeerGlobals;

type RequestStart = {
  request: { headers: Record<string, string | string[] | undefined> };
  socket: { remoteAddress?: string };
};

export function installPeerAddressHeader() {
  if (g.seedPeerHeader) return;
  const name = `x-seed-peer-${randomBytes(12).toString("hex")}`;
  subscribe("http.server.request.start", (message) => {
    const { request, socket } = message as RequestStart;
    request.headers[name] = socket?.remoteAddress ?? "";
  });
  g.seedPeerHeader = name;
}

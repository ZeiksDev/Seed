// Corre uma vez quando o servidor Next arranca (antes de aceitar pedidos).
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { installPeerAddressHeader } = await import("@/lib/peer-address");
    installPeerAddressHeader();
  }
}

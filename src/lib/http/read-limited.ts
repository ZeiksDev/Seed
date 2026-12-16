// Leitura do corpo de um pedido com teto de bytes.
// Não confia no Content-Length (pode faltar ou mentir, ex. com chunked): lê o fluxo e pára assim que
// passar o teto, cancelando o resto. Sem dependências do servidor, para poder ser testado diretamente.

export class BodyTooLargeError extends Error {
  readonly status = 413;
  constructor(readonly limit: number) {
    super("O pedido é demasiado grande.");
    this.name = "BodyTooLargeError";
  }
}

/**
 * Lê o corpo inteiro de `request` para memória, até `maxBytes`.
 * Lança `BodyTooLargeError` (sem ler mais) se o Content-Length declarado ou os bytes recebidos passarem o teto.
 */
export async function readLimitedBody(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError(maxBytes);
  if (!request.body) return new Uint8Array(0);

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new BodyTooLargeError(maxBytes);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/** Lê o corpo (até `maxBytes`) e interpreta-o como JSON. Devolve `null` se não for JSON válido. */
export async function readLimitedJson(request: Request, maxBytes: number): Promise<unknown> {
  const bytes = await readLimitedBody(request, maxBytes);
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    return null;
  }
}

/** Lê o corpo (até `maxBytes`) e interpreta-o como formulário (multipart ou urlencoded). `null` se falhar. */
export async function readLimitedFormData(request: Request, maxBytes: number): Promise<FormData | null> {
  const bytes = await readLimitedBody(request, maxBytes);
  const contentType = request.headers.get("content-type");
  try {
    return await new Response(bytes, contentType ? { headers: { "content-type": contentType } } : undefined).formData();
  } catch {
    return null;
  }
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { isPostVisibleTo, postVisibleTo, withPostVisibility } from "@/lib/services/post-visibility";
import { BodyTooLargeError, readLimitedBody, readLimitedFormData, readLimitedJson } from "@/lib/http/read-limited";

// Comunidade: quem vê publicações partilhadas com um grupo, e leitura de corpos de pedidos com teto.

test("filtro Prisma: sem grupo, autora ou membro do grupo", () => {
  assert.deepEqual(postVisibleTo("u1"), {
    OR: [{ groupId: null }, { authorId: "u1" }, { group: { members: { some: { userId: "u1" } } } }],
  });
});

test("withPostVisibility mantém os outros filtros (AND, nunca substitui)", () => {
  const where = withPostVisibility("u1", { authorId: "u2", OR: [{ type: "question" }] });
  assert.deepEqual(where, {
    AND: [{ authorId: "u2", OR: [{ type: "question" }] }, postVisibleTo("u1")],
  });
});

test("publicação sem grupo é visível para todas as pessoas", () => {
  assert.equal(isPostVisibleTo({ groupId: null, authorId: "a" }, "b", []), true);
});

test("publicação de grupo: só membros e autora", () => {
  const post = { groupId: "g1", authorId: "a" };
  assert.equal(isPostVisibleTo(post, "a", []), true, "autora");
  assert.equal(isPostVisibleTo(post, "m", ["g1"]), true, "membro");
  assert.equal(isPostVisibleTo(post, "x", []), false, "fora do grupo");
  assert.equal(isPostVisibleTo(post, "x", new Set(["g2"])), false, "membro de outro grupo");
});

function streamRequest(chunks: Uint8Array[], headers: Record<string, string> = {}) {
  let cancelled = false;
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = chunks[i++];
      if (chunk) controller.enqueue(chunk);
      else controller.close();
    },
    cancel() {
      cancelled = true;
    },
  });
  const request = new Request("http://localhost/api", { method: "POST", body, headers, duplex: "half" } as RequestInit);
  return { request, wasCancelled: () => cancelled };
}

test("readLimitedBody: lê até ao teto", async () => {
  const { request } = streamRequest([new Uint8Array([1, 2]), new Uint8Array([3])]);
  assert.deepEqual([...(await readLimitedBody(request, 3))], [1, 2, 3]);
});

test("readLimitedBody: pára e cancela o fluxo ao passar o teto, mesmo sem Content-Length", async () => {
  const { request, wasCancelled } = streamRequest([new Uint8Array(4), new Uint8Array(4), new Uint8Array(4)]);
  await assert.rejects(readLimitedBody(request, 6), BodyTooLargeError);
  assert.equal(wasCancelled(), true);
});

test("readLimitedBody: recusa logo um Content-Length acima do teto", async () => {
  const request = new Request("http://localhost/api", { method: "POST", body: "x".repeat(20) });
  await assert.rejects(readLimitedBody(request, 10), (e: unknown) => e instanceof BodyTooLargeError && e.status === 413);
});

test("readLimitedJson: JSON válido, inválido e vazio", async () => {
  const ok = new Request("http://localhost/api", { method: "POST", body: JSON.stringify({ action: "ask", message: "olá" }) });
  assert.deepEqual(await readLimitedJson(ok, 1024), { action: "ask", message: "olá" });
  const bad = new Request("http://localhost/api", { method: "POST", body: "{nope" });
  assert.equal(await readLimitedJson(bad, 1024), null);
  const empty = new Request("http://localhost/api", { method: "POST" });
  assert.equal(await readLimitedJson(empty, 1024), null);
});

test("readLimitedFormData: lê multipart com ficheiro", async () => {
  const form = new FormData();
  form.set("file", new File([new Uint8Array([1, 2, 3])], "a.png", { type: "image/png" }));
  const request = new Request("http://localhost/api", { method: "POST", body: form });
  const parsed = await readLimitedFormData(request, 64 * 1024);
  const file = parsed?.get("file");
  assert.ok(file instanceof File);
  assert.equal(file.name, "a.png");
  assert.equal(file.size, 3);
});

test("readLimitedFormData: multipart acima do teto é recusado", async () => {
  const form = new FormData();
  form.set("file", new File([new Uint8Array(5000)], "a.bin"));
  const request = new Request("http://localhost/api", { method: "POST", body: form });
  await assert.rejects(readLimitedFormData(request, 1000), BodyTooLargeError);
});

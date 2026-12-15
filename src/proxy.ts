import { NextResponse, type NextRequest } from "next/server";

/** Cabeçalho interno com o caminho pedido (para `requireUser` poder voltar lá depois de entrar). */
const REQUEST_PATH_HEADER = "x-seed-path"; // lido em `requireUser` (src/lib/auth.ts)

// Não faz autenticação (isso é feito no servidor, em cada layout/ação): só passa o caminho pedido
// aos Server Components, que não têm outra forma de o saber.
export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const params = new URLSearchParams(url.search);
  params.delete("_rsc");
  const query = params.toString();
  const headers = new Headers(request.headers);
  headers.set(REQUEST_PATH_HEADER, `${url.pathname}${query ? `?${query}` : ""}`.slice(0, 512));
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|icon.svg|icons/|manifest.webmanifest|apple-icon).*)"],
};

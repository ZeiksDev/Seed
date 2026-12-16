import "server-only";
import bcrypt from "bcryptjs";

// Hash de palavras-passe, separado de `auth.ts` (que depende de next/headers e next/navigation)
// para poder ser usado em scripts de linha de comandos, como `npm run admin:create`.

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/**
 * Cria ou promove um administrador.
 *
 *   npm run admin:create -- pessoa@exemplo.pt
 *     → promove uma conta que já existe (regista-te primeiro na app).
 *
 *   ADMIN_PASSWORD='uma-palavra-passe-forte' npm run admin:create -- pessoa@exemplo.pt "Nome"
 *     → cria a conta se ainda não existir (a palavra-passe vem do ambiente, nunca da linha de comandos).
 *
 *   npm run admin:create -- --remove pessoa@exemplo.pt
 *     → retira a permissão de administrador.
 */
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";

const MIN_PASSWORD = 10;

async function main() {
  const args = process.argv.slice(2);
  const remove = args[0] === "--remove";
  const [rawEmail, ...nameParts] = remove ? args.slice(1) : args;
  const email = rawEmail?.trim().toLowerCase();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error("Indica um email válido: npm run admin:create -- pessoa@exemplo.pt");
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (remove) {
    if (!existing) throw new Error(`Não existe nenhuma conta com o email ${email}.`);
    await db.user.update({ where: { id: existing.id }, data: { role: "user" } });
    console.log(`${email} deixou de ser administrador.`);
    return;
  }
  if (existing) {
    await db.user.update({ where: { id: existing.id }, data: { role: "admin" } });
    console.log(`${email} é agora administrador. Abre /admin na app.`);
    return;
  }

  const password = process.env.ADMIN_PASSWORD ?? "";
  if (password.length < MIN_PASSWORD) {
    throw new Error(
      `Não existe conta com ${email}. Regista-te na app e volta a correr o comando, ou define ` +
        `ADMIN_PASSWORD (mínimo ${MIN_PASSWORD} caracteres) para a criar já.`,
    );
  }
  const name = nameParts.join(" ").trim() || email.split("@")[0]!;
  await db.user.create({ data: { email, name, role: "admin", passwordHash: await hashPassword(password) } });
  console.log(`Conta de administrador criada para ${email}. Entra na app, termina a configuração e abre /admin.`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await db.$disconnect();
    process.exit(1);
  });

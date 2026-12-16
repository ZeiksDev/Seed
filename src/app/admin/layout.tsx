import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminSidebar, AdminTopNav } from "@/components/admin/admin-nav";

// Backoffice: só para administradores (verificado no servidor, a partir da base de dados).
// Sem sessão → /entrar; sessão sem permissão → 404. Cada Server Action volta a verificar.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Backoffice", template: "%s · Backoffice · Seed" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar para o conteúdo
      </a>
      <AdminSidebar userName={user.name} />
      <div className="min-w-0 flex-1">
        <AdminTopNav />
        <main id="conteudo" className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}

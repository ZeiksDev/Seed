import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { HobbyForm } from "@/components/admin/hobby-form";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Novo passatempo" };

export default async function NewHobbyPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader
        crumbs={[{ href: "/admin/passatempos", label: "Passatempos" }]}
        title="Novo passatempo"
        subtitle="Fica em rascunho (só visível aqui) até o publicares. Depois de criar, adiciona lições e exercícios."
      />
      <HobbyForm hobbyId={null} />
    </>
  );
}

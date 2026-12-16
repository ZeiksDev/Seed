import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ExampleForm } from "@/components/admin/example-form";
import { contentTree } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Novo exemplo" };

export default async function NewExamplePage() {
  await requireAdmin();
  const tree = await contentTree();
  return (
    <>
      <AdminPageHeader
        crumbs={[{ href: "/admin/exemplos", label: "Exemplos" }]}
        title="Novo exemplo"
        subtitle="Fica em rascunho até o publicares."
      />
      <ExampleForm exampleId={null} tree={tree} />
    </>
  );
}

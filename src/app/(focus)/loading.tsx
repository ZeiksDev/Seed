import { LoadingRegion, Skeleton } from "@/components/ui";

// Esqueleto dos ecrãs de foco: barra de topo (voltar + título) e blocos neutros. Sem conteúdo falso.
export default function FocusLoading() {
  return (
    <LoadingRegion className="flex flex-1 flex-col">
      <div className="flex min-h-16 items-center gap-3 pt-4 pb-2">
        <Skeleton shape="block" tone="white" className="size-12 shrink-0" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton shape="block" className="mt-2 h-8 w-3/4" />
      <Skeleton tone="soft" className="mt-3 h-4 w-1/2" />
      <Skeleton shape="card" tone="white" className="mt-6 h-40" />
      <Skeleton shape="card" tone="white" className="mt-4 h-24" />
    </LoadingRegion>
  );
}

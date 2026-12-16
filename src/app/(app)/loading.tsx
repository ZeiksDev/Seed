import { LoadingRegion, Skeleton } from "@/components/ui";

// Esqueleto genérico das 5 secções: só formas neutras (sem textos, números ou pessoas inventadas).
export default function AppLoading() {
  return (
    <LoadingRegion className="pt-4">
      <Skeleton shape="block" className="h-9 w-48 max-w-[70%]" />
      <Skeleton tone="soft" className="mt-3 h-4 w-64 max-w-[85%]" />
      <Skeleton shape="card" tone="white" className="mt-8 h-36" />
      <Skeleton className="mt-8 h-5 w-36" />
      <div className="mt-3 space-y-3">
        <Skeleton shape="card" tone="white" className="h-20" />
        <Skeleton shape="card" tone="white" className="h-20" />
      </div>
    </LoadingRegion>
  );
}

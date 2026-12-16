export default function AdminLoading() {
  return (
    <div role="status" aria-label="A carregar" className="space-y-4 motion-safe:animate-pulse">
      <div className="h-8 w-48 rounded-xl bg-cream-dark" />
      <div className="h-4 w-72 max-w-full rounded-lg bg-cream-dark/70" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-24 rounded-[var(--radius-card)] bg-white/70" />
        <div className="h-24 rounded-[var(--radius-card)] bg-white/70" />
        <div className="h-24 rounded-[var(--radius-card)] bg-white/70" />
      </div>
      <span className="sr-only">A carregar…</span>
    </div>
  );
}

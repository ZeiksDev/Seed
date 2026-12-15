import { requireOnboardedUser } from "@/lib/auth";

// Ecrãs de foco (exercício, mentor, nova publicação, etc.): sem navegação inferior.
export default async function FocusLayout({ children }: LayoutProps<"/">) {
  await requireOnboardedUser();
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pb-6 pt-[max(env(safe-area-inset-top),0.5rem)]">
      {children}
    </main>
  );
}

import { BottomNav } from "@/components/bottom-nav";
import { requireOnboardedUser } from "@/lib/auth";

// Layout das 5 secções principais: exige sessão + onboarding e mostra a navegação inferior.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireOnboardedUser();
  return (
    <>
      <main className="mx-auto max-w-[480px] px-5 pb-32 pt-[max(env(safe-area-inset-top),0.5rem)]">{children}</main>
      <BottomNav />
    </>
  );
}

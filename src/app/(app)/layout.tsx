import { AppSidebar } from "@/components/app-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { SkipLink } from "@/components/shell/skip-link";
import { isAdmin, requireOnboardedUser } from "@/lib/auth";
import { unreadNotificationCount } from "@/lib/services/notifications";

// Layout das 5 secções principais: exige sessão + onboarding.
// Telemóvel/tablet: coluna de 480 px e navegação inferior. Desktop (lg+): barra lateral à esquerda
// e coluna de conteúdo mais larga (max-w-app), centrada no espaço que sobra.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireOnboardedUser();
  const unread = await unreadNotificationCount(user.id);

  return (
    <div className="lg:flex lg:min-h-dvh">
      <SkipLink />
      <AppSidebar
        showAdmin={isAdmin(user)}
        unreadNotifications={unread}
        user={{ name: user.name, avatarColor: user.avatarColor }}
      />
      <main
        id="conteudo"
        tabIndex={-1}
        className="app-column mx-auto w-full min-w-0 px-5 pt-[max(env(safe-area-inset-top),0.5rem)] pb-[calc(env(safe-area-inset-bottom)+7.5rem)] outline-none lg:flex-1 lg:px-10 lg:pt-6 lg:pb-16"
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}

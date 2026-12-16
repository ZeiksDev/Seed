import type { Metadata } from "next";
import { requireOnboardedUser } from "@/lib/auth";
import { getSeedProfile } from "@/lib/services/seed";
import { returnLine } from "@/lib/seed-voice";
import { formatDate } from "@/lib/format";
import { Card, Eyebrow, ProgressBar } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { findLastWork } from "./last-work";
import { ReturnActions } from "./return-actions";

export const metadata: Metadata = { title: "Bem-vindo de volta" };

const GREETING = "Olá! Já passou algum tempo.";

export default async function ReturnPage() {
  const user = await requireOnboardedUser();
  const [{ seed, mascot }, lastWork] = await Promise.all([getSeedProfile(user.id), findLastWork(user.id)]);

  const line = returnLine(seed.personality).replace(/^Olá! Já passou algum tempo\.\s*/, "");
  const subtitle = lastWork ? line : "Que bom ver-te. Quando quiseres, começamos com um exercício curto — ao teu ritmo.";

  return (
    <>
      <div aria-hidden className="fixed inset-0 bg-gradient-to-b from-sun via-[#fbf4df] to-cream" />
      <div className="relative z-10 flex flex-1 flex-col">
        <section className="flex flex-1 flex-col items-center justify-center pt-10 text-center animate-pop">
          <Mascot {...mascot} size={140} animated title={seed.name} />
          <h1 className="mt-6 text-[30px] leading-[1.15] font-bold tracking-tight text-ink">{GREETING}</h1>
          <p className="mt-3 max-w-[340px] text-[17px] leading-snug text-ink-soft">{subtitle}</p>

          {lastWork?.kind === "lesson" && (
            <Card className="mt-6 w-full text-left">
              <Eyebrow>
                <span aria-hidden>{lastWork.hobby.emoji}</span> {lastWork.hobby.name}
              </Eyebrow>
              <div className="mt-1.5 text-[18px] font-bold text-ink">{lastWork.title}</div>
              <ProgressBar value={lastWork.progress} className="mt-3" />
              <div className="mt-3 text-[14px] text-muted">
                Última resposta a {formatDate(lastWork.date)}
                {lastWork.nextTitle ? ` · a seguir: ${lastWork.nextTitle}` : " · lição concluída"}
              </div>
            </Card>
          )}
          {lastWork?.kind === "project" && (
            <Card className="mt-6 w-full text-left">
              <Eyebrow>Último projeto</Eyebrow>
              <div className="mt-1.5 text-[18px] font-bold text-ink">{lastWork.title}</div>
              <div className="mt-3 text-[14px] text-muted">Guardado a {formatDate(lastWork.date)}</div>
            </Card>
          )}
        </section>

        <div className="pt-8">
          <ReturnActions hasLastWork={!!lastWork} />
          <p className="mt-3 text-center text-[13px] text-muted">Sem sequências perdidas. Cada pessoa tem o seu ritmo.</p>
        </div>
      </div>
    </>
  );
}

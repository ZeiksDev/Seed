import type { Metadata } from "next";
import { LegalPage } from "./legal-page";

export const metadata: Metadata = { title: "Termos de Utilização" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Termos de Utilização"
      updated="dezembro de 2026"
      intro={
        <p>
          A Seed é um espaço para desenvolveres os teus interesses ao teu ritmo, aprenderes a praticar e cresceres com outras
          pessoas. Ao criares uma conta, aceitas estas regras simples, pensadas para que a Seed continue a ser um lugar seguro e
          acolhedor.
        </p>
      }
      sections={[
        {
          title: "A tua conta",
          body: (
            <>
              <p>Tens de indicar um email válido e escolher uma palavra-passe só tua. És responsável pelo que acontece na tua conta.</p>
              <p>Se tiveres menos de 16 anos, precisas da autorização de um encarregado de educação para usar a Seed.</p>
            </>
          ),
        },
        {
          title: "O teu conteúdo",
          body: (
            <>
              <p>
                Tudo o que crias e partilhas continua a ser teu. Ao publicares na Comunidade, autorizas a Seed a mostrar esse conteúdo
                às outras pessoas da plataforma, apenas para esse fim.
              </p>
              <p>Só partilhes trabalhos que sejam teus ou que tenhas autorização para partilhar.</p>
            </>
          ),
        },
        {
          title: "Respeito na Comunidade",
          body: (
            <>
              <p>
                Na Seed valorizamos o contributo, não a popularidade. Dá feedback construtivo, ajuda quem está a começar e respeita
                ritmos diferentes do teu.
              </p>
              <p>
                Não é permitido assédio, discurso de ódio, spam, conteúdo ilegal ou sexualmente explícito. Podemos remover conteúdo
                ou suspender contas que não respeitem estas regras.
              </p>
            </>
          ),
        },
        {
          title: "O assistente (IA)",
          body: (
            <p>
              O assistente da Seed usa inteligência artificial (um modelo de linguagem de um fornecedor externo) para te dar pistas, explicar erros e sugerir o próximo passo. Só responde quando lhe pedes. Pode enganar-se: usa o teu
              próprio critério e não partilhes dados pessoais sensíveis nas conversas.
            </p>
          ),
        },
        {
          title: "Disponibilidade",
          body: (
            <p>
              Fazemos o possível para que a Seed esteja sempre disponível e os teus dados seguros, mas o serviço é fornecido tal como
              está. Podemos melhorar ou alterar funcionalidades ao longo do tempo.
            </p>
          ),
        },
        {
          title: "Sair quando quiseres",
          body: (
            <p>
              Podes apagar a tua conta a qualquer momento em Definições. Ao fazê-lo, os teus dados e conteúdos são eliminados de forma
              permanente.
            </p>
          ),
        },
        {
          title: "Alterações",
          body: (
            <p>
              Se mudarmos estes termos de forma relevante, avisamos-te dentro da aplicação. Continuar a usar a Seed depois disso
              significa que aceitas a nova versão.
            </p>
          ),
        },
      ]}
    />
  );
}

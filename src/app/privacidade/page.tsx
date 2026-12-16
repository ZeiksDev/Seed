import type { Metadata } from "next";
import { LegalPage } from "../termos/legal-page";

export const metadata: Metadata = { title: "Política de Privacidade" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      updated="dezembro de 2026"
      intro={
        <p>
          A tua privacidade importa. Recolhemos apenas o necessário para a Seed funcionar e nunca vendemos os teus dados. Esta
          política explica o que guardamos, porquê e quais são os teus direitos, de acordo com o RGPD.
        </p>
      }
      sections={[
        {
          title: "O que guardamos",
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>Dados da conta: nome, email e palavra-passe (guardada de forma cifrada, nunca em texto simples).</li>
              <li>Preferências: interesses, experiência, tempo disponível, objetivos e a personalização da tua Seed.</li>
              <li>O que crias: exercícios, projetos, ficheiros enviados, publicações, comentários e conversas com o assistente.</li>
              <li>Dados técnicos mínimos: um cookie de sessão e a data da tua última visita.</li>
            </ul>
          ),
        },
        {
          title: "Para que usamos",
          body: (
            <>
              <p>Para criar o teu percurso, sugerir exercícios, mostrar a tua evolução e ligar-te a pessoas com interesses parecidos.</p>
              <p>Não usamos os teus dados para publicidade nem para te prender à aplicação.</p>
            </>
          ),
        },
        {
          title: "Cookies",
          body: (
            <p>
              Usamos apenas um cookie essencial para manter a tua sessão iniciada. Não usamos cookies de publicidade nem de
              rastreamento de terceiros.
            </p>
          ),
        },
        {
          title: "O que é público",
          body: (
            <p>
              O teu nome, a tua biografia, as tuas conquistas e aquilo que publicas na Comunidade podem ser vistos por outras pessoas
              da Seed. O teu email nunca é mostrado.
            </p>
          ),
        },
        {
          title: "Assistente com inteligência artificial",
          body: (
            <p>
              Quando pedes ajuda ao assistente, a tua mensagem, o enunciado do exercício e a tua última resposta são enviados a um fornecedor de inteligência
              artificial apenas para gerar a resposta. Evita partilhar dados pessoais sensíveis nessas conversas.
            </p>
          ),
        },
        {
          title: "Os teus direitos",
          body: (
            <>
              <p>
                Podes consultar e corrigir os teus dados em Definições, e apagar a tua conta a qualquer momento — isso elimina todos
                os teus dados de forma permanente.
              </p>
              <p>Tens também o direito de apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD).</p>
            </>
          ),
        },
        {
          title: "Segurança e conservação",
          body: (
            <p>
              Protegemos os dados com ligações cifradas, palavras-passe com hash e acesso restrito. Guardamos os teus dados enquanto a
              tua conta existir.
            </p>
          ),
        },
      ]}
    />
  );
}

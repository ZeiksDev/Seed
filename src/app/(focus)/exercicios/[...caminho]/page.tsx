import { permanentRedirect } from "next/navigation";

/**
 * Os exercícios antigos (por pessoa, com fases e envio de ficheiros) deixaram de existir: os
 * exercícios vivem agora nas lições (/licoes/[id]). Ligações antigas levam ao crescimento.
 */
export default function OldExercisePage() {
  permanentRedirect("/crescer");
}

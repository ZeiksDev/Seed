"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { changeStatusAction, deleteContentAction } from "@/app/admin/actions";
import { allowedTransitions, TRANSITION_LABELS } from "@/lib/admin/status";
import type { ContentKind, StatusTransition } from "@/lib/admin/schemas";
import { ActionFeedback } from "./action-feedback";
import { useAdminAction } from "./use-admin-action";

const ICONS: Record<StatusTransition, typeof Eye> = {
  publish: Eye,
  unpublish: EyeOff,
  archive: Archive,
  restore: ArchiveRestore,
};

const CONFIRM: Partial<Record<StatusTransition | "delete", string>> = {
  archive: "Arquivar? Deixa de aparecer na app, mas o progresso das pessoas mantém-se.",
  unpublish: "Voltar a rascunho? Deixa de aparecer na app até voltares a publicar.",
  delete: "Apagar este rascunho de vez? Não é possível desfazer.",
};

/**
 * Botões de estado (Publicar, Voltar a rascunho, Arquivar, Restaurar) e, quando permitido, Apagar.
 * A permissão e a transição são sempre verificadas de novo no servidor.
 */
export function StatusActions({
  kind,
  id,
  status,
  canDelete = false,
  deleteRedirect,
  size = "sm",
}: {
  kind: ContentKind;
  id: string;
  status: string;
  /** Só rascunhos sem atividade real podem ser apagados (o servidor volta a verificar). */
  canDelete?: boolean;
  deleteRedirect?: string;
  size?: "sm" | "md";
}) {
  const { run, pending, feedback } = useAdminAction();
  const [confirming, setConfirming] = useState<StatusTransition | "delete" | null>(null);
  const transitions = allowedTransitions(status);

  function trigger(action: StatusTransition | "delete") {
    if (CONFIRM[action] && confirming !== action) {
      setConfirming(action);
      return;
    }
    setConfirming(null);
    if (action === "delete") run(() => deleteContentAction({ kind, id }, deleteRedirect));
    else run(() => changeStatusAction({ kind, id, transition: action }));
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {transitions.map((t) => {
          const Icon = ICONS[t];
          return (
            <Button
              key={t}
              type="button"
              size={size}
              variant={t === "publish" ? "primary" : "secondary"}
              disabled={pending}
              onClick={() => trigger(t)}
            >
              <Icon className="size-4" aria-hidden />
              {TRANSITION_LABELS[t]}
            </Button>
          );
        })}
        {canDelete && (
          <Button type="button" size={size} variant="danger" disabled={pending} onClick={() => trigger("delete")}>
            <Trash2 className="size-4" aria-hidden />
            Apagar
          </Button>
        )}
      </div>
      {confirming && (
        <div role="alertdialog" aria-label="Confirmar ação" className="animate-pop flex flex-wrap items-center gap-2 rounded-xl bg-sun px-3 py-2 text-[14px] text-sun-ink">
          <span className="flex-1 min-w-[12rem]">{CONFIRM[confirming]}</span>
          <Button type="button" size="sm" variant={confirming === "delete" ? "danger" : "dark"} disabled={pending} onClick={() => trigger(confirming)} autoFocus>
            Confirmar
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(null)}>
            Cancelar
          </Button>
        </div>
      )}
      <ActionFeedback feedback={feedback} />
    </div>
  );
}

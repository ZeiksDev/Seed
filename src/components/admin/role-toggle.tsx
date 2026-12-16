"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { setUserRoleAction } from "@/app/admin/pessoas/actions";
import { ActionFeedback } from "./action-feedback";
import { useAdminAction } from "./use-admin-action";

/** Promover / retirar administrador. O servidor impede alterar o próprio papel e remover o último admin. */
export function RoleToggle({
  userId,
  name,
  role,
  disabledReason,
}: {
  userId: string;
  name: string;
  role: string;
  disabledReason?: string;
}) {
  const { run, pending, feedback } = useAdminAction();
  const [confirming, setConfirming] = useState(false);
  const isAdmin = role === "admin";
  const nextRole = isAdmin ? "user" : "admin";

  if (disabledReason) return <p className="text-[13px] text-muted">{disabledReason}</p>;

  return (
    <div className="flex flex-col items-start gap-1.5">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirmar alteração de papel de ${name}`}>
          <Button
            type="button"
            size="sm"
            variant={isAdmin ? "danger" : "primary"}
            disabled={pending}
            autoFocus
            onClick={() => {
              setConfirming(false);
              run(() => setUserRoleAction({ userId, role: nextRole }));
            }}
          >
            {isAdmin ? "Sim, retirar" : "Sim, promover"}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <Button type="button" size="sm" variant="secondary" disabled={pending} onClick={() => setConfirming(true)}>
          {isAdmin ? "Retirar administração" : "Tornar administrador(a)"}
        </Button>
      )}
      <ActionFeedback feedback={feedback} />
    </div>
  );
}

"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, LogOut } from "lucide-react";
import { Button, FormError, inputClass } from "@/components/ui";
import { SubmitButton } from "@/app/entrar/form-parts";
import { deleteAccount, logout, type SettingsState } from "./actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <SubmitButton pendingText="A terminar sessão…" variant="secondary" size="md" className="w-full">
        <LogOut className="size-4" aria-hidden /> Terminar sessão
      </SubmitButton>
    </form>
  );
}

export function DeleteAccount() {
  const [state, action] = useActionState<SettingsState, FormData>(deleteAccount, {});
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");

  if (!confirming) {
    return (
      <Button type="button" variant="danger" size="md" className="w-full" onClick={() => setConfirming(true)}>
        Apagar conta
      </Button>
    );
  }

  return (
    <form action={action} className="rounded-[var(--radius-card)] border border-red-200 bg-red-50/60 p-4">
      <FormError message={state.error} />
      <p className="text-[15px] leading-snug text-ink">
        Isto apaga para sempre a tua conta, a tua Seed, o teu progresso nas lições, as tuas respostas, projetos, ficheiros e publicações. Não é possível desfazer.
      </p>
      <label className="mt-4 block">
        <span className="block text-[15px] font-semibold text-ink-soft mb-1.5">
          Escreve <strong>APAGAR</strong> para confirmar
        </span>
        <input
          name="confirm"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={inputClass}
        />
      </label>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="md"
          className="flex-1"
          onClick={() => {
            setConfirming(false);
            setTyped("");
          }}
        >
          Cancelar
        </Button>
        <div className="flex-1">
          {typed.trim() === "APAGAR" ? (
            <DangerSubmit />
          ) : (
            <button type="button" disabled className={dangerClass}>
              Apagar para sempre
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

const dangerClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-5 text-[15px] font-semibold text-white transition hover:bg-red-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

function DangerSubmit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={dangerClass}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? "A apagar…" : "Apagar para sempre"}
    </button>
  );
}

import { FormError } from "@/components/ui";
import type { SettingsState } from "./actions";

/** Mensagem de sucesso ou erro de um formulário de Definições. */
export function FormStatus({ state }: { state: SettingsState }) {
  if (state.error) return <FormError message={state.error} />;
  if (state.ok && state.message) {
    return (
      <div role="status" className="mb-4 rounded-xl border border-leaf/20 bg-leaf-mist px-4 py-3 text-sm font-medium text-leaf">
        {state.message}
      </div>
    );
  }
  return null;
}

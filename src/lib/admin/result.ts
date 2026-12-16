import type { FieldErrors } from "./zod-pt";

/** Resposta das Server Actions do backoffice. */
export type ActionResult =
  | { ok: true; message: string; href?: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

export const ok = (message: string, href?: string): ActionResult => ({ ok: true, message, ...(href ? { href } : {}) });
export const fail = (error: string, fieldErrors?: FieldErrors): ActionResult => ({
  ok: false,
  error,
  ...(fieldErrors ? { fieldErrors } : {}),
});

/** What every Server Action returns, so forms can show a message without try/catch. */
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

/** State for forms that use useActionState (login, register, review). */
export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
  values?: Record<string, string>;
}

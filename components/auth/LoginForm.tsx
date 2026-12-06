"use client";

// Client Component: useActionState shows the Server Action's errors (empty fields,
// wrong password) and disables the button while it runs.

import { useActionState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/action-result";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(loginAction, {});
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-4">
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <FormField id="login-email" label="Email" error={err.email}>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={state.values?.email}
          aria-invalid={Boolean(err.email || state.error)}
          className={inputClass}
        />
      </FormField>
      <FormField id="login-password" label="Password" error={err.password}>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(err.password || state.error)}
          className={inputClass}
        />
      </FormField>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        <LogIn className="h-5 w-5" /> {pending ? "Logging in…" : "Log in"}
      </Button>
      <p className="text-center text-sm text-ink/60">
        New to Safar?{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

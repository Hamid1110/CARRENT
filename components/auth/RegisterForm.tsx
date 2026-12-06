"use client";

// Client Component: useActionState shows field errors from the registerAction Server
// Action (duplicate email, weak password, passwords that don't match, empty fields).

import { useActionState } from "react";
import Link from "next/link";
import { CarFront, UserPlus, UserRound } from "lucide-react";
import { registerAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/action-result";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(registerAction, {});
  const err = state.fieldErrors ?? {};
  const accountType = state.values?.accountType ?? "USER";

  return (
    <form action={formAction} noValidate className="space-y-4">
      <fieldset key={accountType}>
        <legend className="mb-1.5 text-sm font-semibold">I want to</legend>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "USER", label: "Rent cars", icon: UserRound },
            { value: "OWNER", label: "List my cars", icon: CarFront },
          ].map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input type="radio" name="accountType" value={opt.value} defaultChecked={accountType === opt.value} className="peer sr-only" />
              <span className="flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold peer-checked:border-accent peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                <opt.icon className="h-4 w-4 text-brand-700" /> {opt.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormField id="reg-name" label="Full name" error={err.name}>
        <input id="reg-name" name="name" autoComplete="name" placeholder="e.g. Ali Raza" defaultValue={state.values?.name} aria-invalid={Boolean(err.name)} className={inputClass} />
      </FormField>
      <FormField id="reg-email" label="Email" error={err.email}>
        <input id="reg-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={state.values?.email} aria-invalid={Boolean(err.email)} className={inputClass} />
      </FormField>
      <FormField id="reg-password" label="Password" error={err.password} hint="At least 8 characters, with a letter and a number.">
        <input id="reg-password" name="password" type="password" autoComplete="new-password" aria-invalid={Boolean(err.password)} className={inputClass} />
      </FormField>
      <FormField id="reg-confirm" label="Confirm password" error={err.confirm}>
        <input id="reg-confirm" name="confirm" type="password" autoComplete="new-password" aria-invalid={Boolean(err.confirm)} className={inputClass} />
      </FormField>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        <UserPlus className="h-5 w-5" /> {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-sm text-ink/60">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

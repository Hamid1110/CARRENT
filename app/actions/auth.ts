"use server";

// Server Actions for login, register and logout (used with useActionState in the forms).

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { homeFor } from "@/lib/session";
import { registerUser } from "@/lib/services/users";
import { loginSchema, registerSchema } from "@/lib/validation";
import type { FormState } from "@/lib/action-result";
import type { ZodError } from "zod";

/** Only allow redirects back to a page on this site (stops ?callbackUrl=https://evil.com). */
function safeCallback(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/** One message per field, e.g. { email: "Please enter your email." } */
function fieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (error) {
    // Wrong email or password: Auth.js throws CredentialsSignin.
    if (error instanceof AuthError) return { error: "Wrong email or password. Please try again.", values };
    throw error;
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { role: true } });
  redirect(safeCallback(formData.get("callbackUrl")) ?? homeFor(user?.role ?? "USER"));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
    accountType: formData.get("accountType") ?? "USER",
  };
  const values = { name: String(input.name ?? ""), email: String(input.email ?? ""), accountType: String(input.accountType) };
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof AppError) return { fieldErrors: { email: error.message }, values };
    console.error(error);
    return { error: "Could not create your account. Please try again.", values };
  }

  // Log the new user in straight away.
  await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
  redirect(homeFor(parsed.data.accountType));
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

/** GitHub sign-in (bonus). Only shown when the GitHub keys are set in .env. */
export async function githubSignInAction(formData: FormData): Promise<void> {
  await signIn("github", { redirectTo: safeCallback(formData.get("callbackUrl")) ?? "/dashboard" });
}

"use client";

// Client Component: a fake login form. There is no backend, so it only checks the
// demo username/password in the browser and tells the parent via onLogin().

import { useState } from "react";
import type { FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";

interface AdminLoginProps {
  onLogin: () => void;
}

// Admin credentials (no real backend in this project).
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter both username and password.");
      return;
    }
    if (username.trim() !== ADMIN_USER || password !== ADMIN_PASS) {
      setError("Wrong username or password.");
      return;
    }
    onLogin();
  }

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-ink/10 bg-white p-8 shadow-xl shadow-ink/5">
        <span className="cta-accent grid h-14 w-14 place-items-center rounded-2xl">
          <LockKeyhole className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-extrabold">Admin sign in</h2>
        <p className="mt-1 text-sm text-ink/60">Manage cars, deals and bookings.</p>
        <div className="mt-6 space-y-4">
          <FormField id="admin-user" label="Username">
            <input id="admin-user" autoComplete="username" className={inputClass} value={username} onChange={(e) => { setUsername(e.target.value); setError(""); }} aria-invalid={Boolean(error)} />
          </FormField>
          <FormField id="admin-pass" label="Password">
            <input id="admin-pass" type="password" autoComplete="current-password" className={inputClass} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} aria-invalid={Boolean(error)} />
          </FormField>
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="mt-6 w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}

import type { ReactNode } from "react";
import { LockKeyhole } from "lucide-react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** The card layout shared by the login and register pages. */
export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-mist px-4 pt-36 pb-16">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto w-full max-w-md rounded-3xl border border-ink/10 bg-white p-8 shadow-xl shadow-ink/5">
        <span className="cta-accent grid h-14 w-14 place-items-center rounded-2xl">
          <LockKeyhole className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-1 mb-6 text-ink/60">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}

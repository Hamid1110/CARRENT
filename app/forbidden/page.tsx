import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to open this page.",
  robots: { index: false },
};

/** Shown when a logged-in user opens a page their role is not allowed to see (HTTP 403). */
export default function ForbiddenPage() {
  return (
    <section className="relative flex min-h-[80vh] items-center bg-mist px-4 pt-40 pb-16">
      <div className="mx-auto max-w-lg text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-red-100 text-red-600">
          <ShieldAlert className="h-10 w-10" />
        </span>
        <p className="mt-6 font-display text-6xl font-extrabold tracking-tighter text-ink/20">403</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">This area is off-limits</h1>
        <p className="mt-3 text-lg text-ink/65">
          Your account doesn&apos;t have permission to open that page. If you think this is a mistake, contact the Safar team.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/dashboard">Go to my dashboard</Button>
          <Button href="/" variant="secondary">
            Back to home
          </Button>
        </div>
      </div>
    </section>
  );
}

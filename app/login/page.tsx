import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { githubEnabled } from "@/auth";
import { githubSignInAction } from "@/app/actions/auth";
import AuthCard from "@/components/auth/AuthCard";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to book cars, see your bookings and manage your saved cars.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const callbackUrl = typeof params.callbackUrl === "string" ? params.callbackUrl : undefined;

  return (
    <AuthCard title="Welcome back" subtitle={callbackUrl ? "Log in to continue to that page." : "Log in to your Safar account."}>
      <LoginForm callbackUrl={callbackUrl} />
      {githubEnabled && (
        <form action={githubSignInAction} className="mt-4 border-t border-ink/10 pt-4">
          {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink font-semibold text-white hover:bg-black"
          >
            <KeyRound className="h-5 w-5" /> Continue with GitHub
          </button>
        </form>
      )}
    </AuthCard>
  );
}

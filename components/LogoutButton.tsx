import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

/** A tiny form that calls the logout Server Action (ends the session, then goes to the home page). */
export default function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className={`inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-ink hover:bg-ink/5 ${className}`}
      >
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </form>
  );
}

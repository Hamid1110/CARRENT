import type { Metadata } from "next";
import Badge from "@/components/Badge";
import DashboardNav from "@/components/dashboard/DashboardNav";
import LogoutButton from "@/components/LogoutButton";
import PageHero from "@/components/PageHero";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "My dashboard", template: "%s | My dashboard | Safar" },
  robots: { index: false },
};

const ROLE_LABEL = { USER: "Customer", OWNER: "Car owner", ADMIN: "Admin" } as const;

/** Server Component: checks the session again (the proxy is only the first check). */
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requirePageUser("/dashboard");

  return (
    <>
      <PageHero
        eyebrow="My account"
        title={
          <>
            Hi, <span className="text-accent">{user.name.split(" ")[0]}.</span>
          </>
        }
        crumbs={[{ href: "/", label: "Home" }, { label: "Dashboard" }]}
      >
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink/65">
          <span>{user.email}</span>
          <Badge tone="accent">{ROLE_LABEL[user.role]}</Badge>
          <LogoutButton className="h-9" />
        </div>
        <DashboardNav role={user.role} />
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">{children}</section>
    </>
  );
}

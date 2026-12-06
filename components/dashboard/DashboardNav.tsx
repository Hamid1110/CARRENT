"use client";

// Client Component: usePathname highlights the open tab.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarFront, Heart, LayoutDashboard, ReceiptText, ShieldCheck } from "lucide-react";
import type { Role } from "@/lib/types";

export default function DashboardNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/bookings", label: "My bookings", icon: ReceiptText },
    { href: "/dashboard/saved", label: "Saved cars", icon: Heart },
    ...(role === "OWNER" || role === "ADMIN" ? [{ href: "/dashboard/owner", label: "My listed cars", icon: CarFront }] : []),
    ...(role === "ADMIN" ? [{ href: "/admin", label: "Admin panel", icon: ShieldCheck }] : []),
  ];
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <nav aria-label="Dashboard" className="mt-6 flex gap-2 overflow-x-auto pb-1">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={isActive(t.href) ? "page" : undefined}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
            isActive(t.href) ? "bg-ink text-white" : "border border-ink/10 bg-white text-ink hover:border-ink/30"
          }`}
        >
          <t.icon className="h-4 w-4" /> {t.label}
        </Link>
      ))}
    </nav>
  );
}

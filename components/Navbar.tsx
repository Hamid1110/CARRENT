"use client";

// Client Component: needs useState for the mobile menu toggle, usePathname to
// highlight the active link, and the shared store for the saved-cars count and the logged-in user.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, LayoutDashboard, LogIn, Menu, Phone, X } from "lucide-react";
import Logo from "./Logo";
import AnnouncementBar from "./AnnouncementBar";
import ScrollProgress from "./ScrollProgress";
import LogoutButton from "./LogoutButton";
import { useRentalStore } from "./providers/RentalStore";

interface NavLink {
  href: string;
  label: string;
}

const links: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Cars" },
  { href: "/road-trips", label: "Road Trips" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Sliding pill: it glides to the hovered link, or back to the active one.
  const [hovered, setHovered] = useState<number | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pillRef = useRef<HTMLSpanElement>(null);
  const { favourites, bookings, settings, user } = useRentalStore();
  const dashboardHref = user?.role === "ADMIN" ? "/admin" : user?.role === "OWNER" ? "/dashboard/owner" : "/dashboard";

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeIndex = links.findIndex((l) => isActive(l.href));

  // Move the pill under the target link (written straight to the DOM, no re-render).
  useEffect(() => {
    const pill = pillRef.current;
    const target = linkRefs.current[hovered ?? activeIndex];
    if (!pill) return;
    if (!target) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.opacity = "1";
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.transform = `translateX(${target.offsetLeft}px)`;
  }, [hovered, activeIndex]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-white/95 backdrop-blur">
      <AnnouncementBar />
      <ScrollProgress />
      <div className="mx-auto flex max-w-7xl py-3 items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <div className="justify-self-start">
          <Logo />
        </div>

        <nav
          aria-label="Main"
          className="relative hidden items-center gap-1 rounded-2xl border border-ink/10 bg-mist/70 p-1 lg:flex"
          onMouseLeave={() => setHovered(null)}
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            className="absolute top-1 bottom-1 left-0 rounded-xl bg-ink opacity-0 shadow-md shadow-ink/20 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.4,0.5,1)]"
          />
          {links.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              onMouseEnter={() => setHovered(i)}
              className={`relative z-10 inline-flex h-10 items-center rounded-xl px-4 text-[0.94rem] font-semibold transition-colors duration-300 ${
                i === (hovered ?? activeIndex) ? "text-white" : "text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 justify-self-end sm:gap-2">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink hover:bg-ink/5 md:inline-flex"
                title={`Logged in as ${user.email}`}
              >
                <LayoutDashboard className="h-4 w-4" />
                {user.role === "ADMIN" ? "Admin" : "Dashboard"}
                {bookings.length > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.7rem] text-white">
                    {bookings.length}
                  </span>
                )}
              </Link>
              <LogoutButton className="hidden md:inline-flex" />
            </>
          ) : (
            <>
              <Link href="/login" className="hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink hover:bg-ink/5 md:inline-flex">
                <LogIn className="h-4 w-4" /> Log in
              </Link>
              <Link href="/register" className="cta-accent hidden h-11 items-center rounded-xl px-4 text-sm font-semibold md:inline-flex">
                Sign up
              </Link>
            </>
          )}
          <Link
            href="/dashboard/saved"
            aria-label={`Saved cars (${favourites.length})`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink hover:border-ink/35"
          >
            <Heart className="h-5 w-5" />
            {favourites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[0.7rem] font-bold text-white">
                {favourites.length}
              </span>
            )}
          </Link>
          <a
            href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
            className="hidden h-11 items-center gap-2 rounded-xl px-2.5 text-sm font-bold text-ink hover:bg-ink/5 xl:inline-flex"
          >
            <Phone className="h-5 w-5 text-accent" />
            {settings.phone}
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white shadow-lg shadow-brand-500/20 hover:bg-brand-600 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="mx-4 mb-3 rounded-2xl border border-ink/10 bg-mist p-2 lg:hidden">
          {[
            ...links,
            ...(user
              ? [{ href: dashboardHref, label: user.role === "ADMIN" ? "Admin panel" : "My dashboard" }, { href: "/dashboard/bookings", label: "My bookings" }]
              : [{ href: "/login", label: "Log in" }, { href: "/register", label: "Sign up" }]),
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block rounded-xl px-4 py-3 font-semibold ${
                isActive(link.href) ? "bg-ink text-white" : "text-ink hover:bg-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && <LogoutButton className="w-full px-4" />}
        </nav>
      )}
    </header>
  );
}

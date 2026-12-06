// Proxy (formerly middleware): the first, quick check before a protected page loads.
// It only reads the signed session cookie. Pages, Server Actions and Route Handlers
// still check the session and role again on the server (see lib/session.ts).

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

const HOME_FOR_ROLE = { ADMIN: "/admin", OWNER: "/dashboard/owner", USER: "/dashboard" } as const;

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const user = request.auth?.user;

  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // 1. Logged out on a protected page → /login?callbackUrl=<the page they wanted>
  if (isProtected && !user) {
    const login = new URL("/login", request.nextUrl);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }

  // 2. Logged in on /login or /register → their own dashboard
  if (isAuthPage && user) {
    return NextResponse.redirect(new URL(HOME_FOR_ROLE[user.role] ?? "/dashboard", request.nextUrl));
  }

  // 3. Not an admin on /admin/* → 403 page
  if (pathname.startsWith("/admin") && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
  }

  // 4. Owner pages are for owners (and admins)
  if (pathname.startsWith("/dashboard/owner") && user && user.role !== "OWNER" && user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};

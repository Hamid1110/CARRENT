// Server-side session helpers. Every protected page, Server Action and Route Handler
// calls one of these. The proxy only does a quick first check; this is the real one.

import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "./prisma";
import { forbidden, isObjectId, unauthorized } from "./errors";
import type { Role, SessionUser } from "./types";

/**
 * The logged-in user, read fresh from the database (so a changed role applies at once),
 * or null. Only safe fields are selected — never the password hash.
 * cache() makes repeated calls in one request hit the database once.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !isObjectId(id)) return null;
  return prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true } });
});

// ---------- For Route Handlers and Server Actions (throw 401 / 403) ----------

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw forbidden();
  return user;
}

// ---------- For pages (redirect instead) ----------

/** Sends logged-out visitors to /login and brings them back to `path` afterwards. */
export async function requirePageUser(path: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(path)}`);
  return user;
}

export async function requirePageRole(path: string, ...roles: Role[]): Promise<SessionUser> {
  const user = await requirePageUser(path);
  if (!roles.includes(user.role)) redirect("/forbidden");
  return user;
}

/** Where each role lands after logging in. */
export function homeFor(role: Role): string {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/dashboard/owner";
  return "/dashboard";
}

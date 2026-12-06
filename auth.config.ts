// Auth.js settings shared by auth.ts and proxy.ts.
// It has no database code, so the proxy stays light: it only reads the signed session cookie.

import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/types";

export const authConfig = {
  pages: { signIn: "/login" },
  // Sessions are signed JWTs in an httpOnly cookie (needed for the Credentials provider).
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [], // added in auth.ts
  callbacks: {
    // Copy the id and role from the token into the session the app reads.
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      if (token.role) session.user.role = token.role as Role;
      return session;
    },
  },
} satisfies NextAuthConfig;

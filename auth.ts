// Auth.js (NextAuth v5) setup: email + password login (Credentials provider),
// plus optional GitHub sign-in when AUTH_GITHUB_ID / AUTH_GITHUB_SECRET are set.

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { authConfig } from "./auth.config";

export const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // A wrong password is a normal event (the form shows a message), so don't log it as an error.
  logger: {
    error(error) {
      if (error.name === "CredentialsSignin") return;
      console.error(error);
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      // Returns the user when the email exists and the password matches the bcrypt hash, otherwise null.
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        if (!user?.password) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.password);
        if (!ok) return null;
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
    ...(githubEnabled ? [GitHub] : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // GitHub sign-in: create a USER account the first time we see this email.
    async signIn({ user, account }) {
      if (account?.provider !== "github") return true;
      if (!user.email) return false;
      await prisma.user.upsert({
        where: { email: user.email.toLowerCase() },
        update: {},
        create: { email: user.email.toLowerCase(), name: user.name ?? user.email.split("@")[0], role: "USER" },
      });
      return true;
    },
    // Runs at sign-in: store our database id and role in the signed token.
    async jwt({ token, user, account }) {
      if (account?.provider === "github" && token.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: token.email.toLowerCase() } });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.name = dbUser.name;
        }
      } else if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
  },
});

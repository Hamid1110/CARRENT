// Account rules: registration (bcrypt-hashed password) and admin role changes.

import bcrypt from "bcryptjs";
import { prisma } from "../prisma";
import { AppError, isObjectId, notFound } from "../errors";
import { publicUserSelect } from "../mappers";
import { registerSchema, roleSchema } from "../validation";
import type { SessionUser } from "../types";

export async function registerUser(input: unknown) {
  const data = registerSchema.parse(input);
  const taken = await prisma.user.findUnique({ where: { email: data.email }, select: { id: true } });
  if (taken) throw new AppError(409, "An account with this email already exists. Try logging in.");
  const password = await bcrypt.hash(data.password, 10); // never store the plain password
  return prisma.user.create({
    data: { name: data.name, email: data.email, password, role: data.accountType },
    select: publicUserSelect,
  });
}

export async function setUserRole(admin: SessionUser, id: string, input: unknown) {
  const { role } = roleSchema.parse(input);
  if (!isObjectId(id)) throw notFound("User");
  if (id === admin.id && role !== "ADMIN") throw new AppError(400, "You cannot remove your own admin role.");
  const existing = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("User");
  return prisma.user.update({ where: { id }, data: { role }, select: publicUserSelect });
}

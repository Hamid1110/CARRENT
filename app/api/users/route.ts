// GET /api/users   ADMIN — list accounts (no password hashes). Query: q (name/email), role

import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { AppError, errorResponse } from "@/lib/errors";
import { queryParams } from "@/lib/http";
import { publicUserSelect } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { ROLES } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireRole("ADMIN");
    const { q, role } = queryParams(request);
    const where: Prisma.UserWhereInput = {};
    if (role) {
      if (!(ROLES as readonly string[]).includes(role)) throw new AppError(400, "Role must be USER, OWNER or ADMIN.");
      where.role = role as (typeof ROLES)[number];
    }
    if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
    const users = await prisma.user.findMany({ where, select: publicUserSelect, orderBy: { createdAt: "asc" } });
    return NextResponse.json({ users });
  } catch (error) {
    return errorResponse(error);
  }
}

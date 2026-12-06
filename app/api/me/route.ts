// GET /api/me   logged in — the current user (safe fields only) and their saved car ids

import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/errors";
import { publicUserSelect } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET() {
  try {
    const { id } = await requireUser();
    const user = await prisma.user.findUnique({ where: { id }, select: { ...publicUserSelect, favouriteIds: true } });
    return NextResponse.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}

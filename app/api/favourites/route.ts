// GET  /api/favourites   logged in — your saved cars
// POST /api/favourites   logged in — save or unsave a car { carId }

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { toCar } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { toggleFavourite } from "@/lib/services/favourites";

export async function GET() {
  try {
    const { id } = await requireUser();
    const user = await prisma.user.findUnique({ where: { id }, select: { favourites: true } });
    return NextResponse.json({ cars: (user?.favourites ?? []).map(toCar) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { carId } = (await readJson(request)) as { carId?: unknown };
    return NextResponse.json(await toggleFavourite(user, carId));
  } catch (error) {
    return errorResponse(error);
  }
}
